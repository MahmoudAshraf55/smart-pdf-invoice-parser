'use client'

import { useState } from 'react'
import { Receipt } from 'lucide-react'
import DropZone from '@/components/DropZone'
import SummaryCards from '@/components/SummaryCards'
import InvoiceTable from '@/components/InvoiceTable'

export default function Home() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-200">
          <Receipt className="h-7 w-7 text-white" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          Smart PDF Invoice Parser
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Drop a PDF invoice &mdash; extract data instantly, export to Excel.
        </p>
      </header>

      <section className="mb-8">
        <DropZone
          onParsed={(result) => {
            setData(result)
            setError(null)
          }}
          onError={(msg) => {
            setError(msg)
            setData(null)
          }}
        />
      </section>

      {error && (
        <div
          className="mb-8 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700 shadow-sm"
          role="alert"
          aria-live="assertive"
        >
          {error}
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <SummaryCards data={data} />
          <InvoiceTable data={data} />
        </div>
      )}

      {!data && !error && (
        <p className="mt-12 text-center text-sm text-gray-400">
          No invoice parsed yet. Upload a PDF above to get started.
        </p>
      )}

      <footer className="mt-16 border-t border-gray-100 pt-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} Smart PDF Invoice Parser
      </footer>
    </main>
  )
}
