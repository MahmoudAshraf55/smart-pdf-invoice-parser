import { FileDown, Inbox } from 'lucide-react'
import { exportToExcel } from '@/utils/excelExport'

export default function InvoiceTable({ data }) {
  if (!data || !Array.isArray(data.items)) return null

  const hasItems = data.items.length > 0

  return (
    <section aria-label="Extracted invoice line items">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Line Items ({data.items.length})
          </h2>
          <button
            onClick={() => {
              exportToExcel(data)
            }}
            disabled={!hasItems}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-300"
            aria-label="Export invoice data to Excel"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Export to Excel
          </button>
        </div>

        {!hasItems && (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <Inbox className="mb-3 h-10 w-10 text-gray-300" aria-hidden="true" />
            <p className="text-sm font-medium text-gray-600">
              No line items detected in this PDF.
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Summary details are still available above.
            </p>
          </div>
        )}

        {hasItems && (

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm" role="table">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                <Th>Item</Th>
                <Th>Qty</Th>
                <Th>Unit Price</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, idx) => (
                <tr
                  key={idx}
                  className="border-b border-gray-50 transition hover:bg-gray-50/50"
                >
                  <Td>{item.name}</Td>
                  <Td>{item.qty}</Td>
                  <Td>
                    ${Number(item.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Td>
                  <Td className="text-right font-medium">
                    ${Number(item.total).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </Td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50/80">
                <td
                  colSpan={3}
                  className="px-5 py-3 text-right text-sm font-semibold text-gray-700"
                >
                  Grand Total
                </td>
                <td className="px-5 py-3 text-right text-sm font-bold text-gray-900">
                  ${Number(data.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        )}
      </div>
    </section>
  )
}

function Th({ children, className = '' }) {
  return (
    <th
      className={`px-5 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 ${className}`}
    >
      {children}
    </th>
  )
}

function Td({ children, className = '' }) {
  return (
    <td className={`px-5 py-3 text-gray-700 ${className}`}>{children}</td>
  )
}
