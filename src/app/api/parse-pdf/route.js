import { NextResponse } from 'next/server'

const READ_ERROR = 'Failed to read PDF. Please ensure it is a valid text-based invoice.'

export async function POST(request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 })
    }

    const isPdfByName =
      typeof file.name === 'string' && file.name.toLowerCase().endsWith('.pdf')
    const isPdfByType = file.type === 'application/pdf'

    if (!isPdfByName && !isPdfByType) {
      return NextResponse.json(
        { error: 'Only PDF files are accepted.' },
        { status: 400 },
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    let text
    try {
      if (typeof DOMMatrix === 'undefined') {
        const DOMMatrixModule = await import('dommatrix')
        globalThis.DOMMatrix = DOMMatrixModule.default || DOMMatrixModule
      }
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      await import('pdfjs-dist/legacy/build/pdf.worker.mjs')
      const pdf = await pdfjs.getDocument({
        data: new Uint8Array(buffer),
        verbosity: 0,
      }).promise
      text = await extractTextFromPdf(pdf)
    } catch {
      return NextResponse.json({ error: READ_ERROR }, { status: 400 })
    }

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: READ_ERROR }, { status: 400 })
    }

    const parsed = parseInvoiceText(text)

    return NextResponse.json(parsed)
  } catch {
    return NextResponse.json({ error: READ_ERROR }, { status: 400 })
  }
}

async function extractTextFromPdf(pdf) {
  let fullText = ''

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const content = await page.getTextContent()

    // Group text items by their y-coordinate to reconstruct lines.
    const rows = new Map()
    for (const item of content.items) {
      if (!('str' in item)) continue
      const y = Math.round(item.transform[5] * 10) / 10
      if (!rows.has(y)) rows.set(y, [])
      rows.get(y).push(item)
    }

    const sortedRows = Array.from(rows.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([, items]) =>
        items
          .sort((a, b) => a.transform[4] - b.transform[4])
          .map((item) => item.str)
          .join(' ')
          .trim(),
      )
      .filter(Boolean)

    fullText += sortedRows.join('\n') + '\n'
    page.cleanup()
  }

  return fullText
}

function parseInvoiceText(text) {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const supplierName = extractSupplierName(lines, text)
  const date = extractDate(text)
  const items = extractItems(lines)
  const grandTotal = extractGrandTotal(text, items)

  return {
    supplierName,
    date,
    items,
    grandTotal,
  }
}

function extractSupplierName(lines, text) {
  const explicitLabels = [
    /(?:from|supplier|vendor|billed by|sold by|issuer)[\s:]*(.+)/i,
  ]

  for (const pattern of explicitLabels) {
    const match = text.match(pattern)
    if (match && match[1].trim()) {
      return match[1].trim()
    }
  }

  // Fallback to the first line that looks like a company name.
  for (const line of lines.slice(0, 10)) {
    const cleaned = line.replace(/^(invoice|invoice#?|quote|order)\s*[:#]?\s*/i, '').trim()
    if (cleaned && !/^\d+$/.test(cleaned) && cleaned.length < 80) {
      return cleaned
    }
  }

  return 'Unknown Supplier'
}

function extractDate(text) {
  const patterns = [
    /(?:date|invoice\s*date|issued|issued\s*on)[\s:]*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/i,
    /(?:date|invoice\s*date|issued|issued\s*on)[\s:]*(\d{4}[/-]\d{1,2}[/-]\d{1,2})/i,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{2,4})/i,
    /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})/,
    /(\d{4}[/-]\d{1,2}[/-]\d{1,2})/,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match && match[1]) {
      return match[1].trim()
    }
  }

  return 'N/A'
}

function extractItems(lines) {
  const items = []
  let inItemsSection = false

  const itemPatterns = [
    // Description  Qty  UnitPrice  Total (require decimal prices to avoid phone numbers)
    /^(.+?)\s+(\d+(?:\.\d+)?)\s+\$?([\d,]+\.\d{2})\s+\$?([\d,]+\.\d{2})$/,
    // Description  Qty x UnitPrice = Total
    /^(.+?)\s+(\d+(?:\.\d+)?)\s*x\s*\$?([\d,]+\.\d{2})\s*=\s*\$?([\d,]+\.\d{2})$/i,
    // Description  UnitPrice x Qty = Total
    /^(.+?)\s+\$?([\d,]+\.\d{2})\s*x\s+(\d+(?:\.\d+)?)\s*=\s*\$?([\d,]+\.\d{2})$/i,
  ]

  const sectionStartWords = /\b(item|description|product|service|qty|quantity|line)\b/i
  const sectionEndWords = /\b(subtotal|total|tax|grand total|amount due|balance)\b/i

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const lower = line.toLowerCase()

    if (!inItemsSection) {
      if (sectionStartWords.test(lower)) {
        inItemsSection = true
        continue
      }
      // Some invoices start line items without a header; detect a line that already
      // looks like an item. This avoids matching addresses such as "123 Business Ave".
      if (itemPatterns.some((pattern) => pattern.test(line))) {
        inItemsSection = true
      } else {
        continue
      }
    }

    if (inItemsSection && sectionEndWords.test(lower)) {
      break
    }

    for (const pattern of itemPatterns) {
      const match = line.match(pattern)
      if (match) {
        const qty = parseFloat(match[2].replace(/,/g, '')) || 1
        const price = parseFloat(match[3].replace(/,/g, '')) || 0
        const total = parseFloat(match[4].replace(/,/g, '')) || 0
        items.push({
          name: sanitizeName(match[1]),
          qty,
          price,
          total,
        })
        break
      }
    }
  }

  return items
}

function extractGrandTotal(text, items) {
  const totalPatterns = [
    /(?:grand\s*total|total\s*due|amount\s*due|balance\s*due)[\s:]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
    /(?:total)\s*[:=]?\s*\$?\s*([\d,]+(?:\.\d{2})?)\s*(?:USD|\$)?/i,
  ]

  for (const pattern of totalPatterns) {
    const match = text.match(pattern)
    if (match) {
      return parseFloat(match[1].replace(/,/g, '')) || 0
    }
  }

  if (items.length > 0) {
    return items.reduce((sum, item) => sum + (item.total || 0), 0)
  }

  return 0
}

function sanitizeName(rawName) {
  return rawName
    .replace(/\s+/g, ' ')
    .replace(/[*#\-]+$/, '')
    .trim()
}
