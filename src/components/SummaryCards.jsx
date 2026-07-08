import { Building2, Calendar, DollarSign } from 'lucide-react'

export default function SummaryCards({ data }) {
  if (!data) return null

  const cards = [
    {
      label: 'Supplier',
      value: data.supplierName || 'N/A',
      icon: Building2,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Invoice Date',
      value: data.date || 'N/A',
      icon: Calendar,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Grand Total',
      value:
        data.grandTotal != null
          ? `$${Number(data.grandTotal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : 'N/A',
      icon: DollarSign,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
  ]

  return (
    <section aria-label="Invoice summary">
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${card.bg}`}>
                <Icon className={`h-6 w-6 ${card.color}`} aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  {card.label}
                </p>
                <p className="mt-0.5 text-lg font-semibold text-gray-900">
                  {card.value}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
