/**
 * Build and trigger a real .xlsx download from parsed invoice data.
 * Dynamically imports xlsx to keep the client bundle lean.
 * Falls back to a CSV blob if the xlsx workbook creation fails.
 */
export async function exportToExcel(data) {
  if (!data || !Array.isArray(data.items)) return

  const safeSupplier = String(data.supplierName || 'invoice').replace(/[^a-z0-9_\-]/gi, '_')
  const fileName = `${safeSupplier}_parsed.xlsx`

  try {
    const XLSX = await import('xlsx')

    const lineItemRows = data.items.map((item) => ({
      Item: item.name,
      Quantity: item.qty,
      'Unit Price': item.price,
      Total: item.total,
    }))

    const summaryRows = [
      {},
      { Item: 'Supplier', Quantity: data.supplierName },
      { Item: 'Date', Quantity: data.date },
      { Item: 'Grand Total', Total: data.grandTotal },
    ]

    const worksheet = XLSX.utils.json_to_sheet([
      { Item: 'Item', Quantity: 'Quantity', 'Unit Price': 'Unit Price', Total: 'Total' },
      ...lineItemRows,
      ...summaryRows,
    ])

    // Auto-size columns for readability
    worksheet['!cols'] = [
      { wch: 40 },
      { wch: 12 },
      { wch: 14 },
      { wch: 14 },
    ]

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoice')

    XLSX.writeFile(workbook, fileName)
  } catch {
    fallbackCsvExport(data, fileName.replace(/\.xlsx$/i, '.csv'))
  }
}

function fallbackCsvExport(data, fileName) {
  const rows = [
    ['Item', 'Quantity', 'Unit Price', 'Total'],
    ...data.items.map((item) => [item.name, item.qty, item.price, item.total]),
    [],
    ['Supplier', data.supplierName, '', ''],
    ['Date', data.date, '', ''],
    ['Grand Total', '', '', data.grandTotal],
  ]

  const csvContent = rows
    .map((row) =>
      row
        .map((cell) => {
          if (cell == null) return ''
          const str = String(cell)
          return str.includes(',') || str.includes('"') || str.includes('\n')
            ? `"${str.replace(/"/g, '""')}"`
            : str
        })
        .join(','),
    )
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
