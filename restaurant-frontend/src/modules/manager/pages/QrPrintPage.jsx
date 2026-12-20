import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { listTables } from '@/api/table.api'
import { PUBLIC_URL } from '@/config/env'
import { RESTAURANT } from '@/config/restaurant'

export default function QrPrintPage() {
  const { data: tables, isPending, isError } = useQuery({ queryKey: ['tables'], queryFn: listTables })

  return (
    <div className="min-h-screen bg-white p-6 text-ink">
      <div className="mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/manager/tables" className="min-h-11 content-center font-bold text-paprika underline">
          ← Back to tables
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted">Tip: in the print window, switch "Background graphics" off.</span>
          <button onClick={() => window.print()} className="min-h-12 rounded-full bg-paprika px-6 font-bold text-white hover:bg-paprika-dark">
            Print
          </button>
        </div>
      </div>

      {isPending ? (
        <p className="text-center text-muted">Loading…</p>
      ) : isError ? (
        <p className="text-center font-bold text-paprika">Couldn't load the tables.</p>
      ) : (
        <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-2 print:grid-cols-2">
          {tables.map((table) => (
            <div key={table.id} className="flex break-inside-avoid flex-col items-center gap-3 rounded-2xl border-2 border-ink p-8 text-center">
              <span className="font-display text-xl font-bold">{RESTAURANT.name}</span>
              <QRCodeSVG value={`${PUBLIC_URL}/t/${table.qrToken}`} size={200} level="M" />
              <b className="font-display text-4xl">Table {table.tableNumber}</b>
              <span className="text-sm">Scan to see the menu and order</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}