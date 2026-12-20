import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import Button from '@/components/ui/Button'
import ConfirmModal from '@/components/ui/ConfirmModal'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { createTable, listTables, regenerateQr } from '@/api/table.api'
import { getErrorMessage } from '@/api/errors'
import { PUBLIC_URL } from '@/config/env'
import { toast } from '@/store/toast.store'
import { formatDate } from '@/utils/format'

export const tableUrl = (table) => `${PUBLIC_URL}/t/${table.qrToken}`

export default function TablesPage() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: ['tables'], queryFn: listTables, retry: 1 })
  const [number, setNumber] = useState('')
  const [error, setError] = useState('')
  const [showing, setShowing] = useState(null)
  const [renewing, setRenewing] = useState(null)

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['tables'] })

  const add = useMutation({
    mutationFn: createTable,
    onSuccess: () => {
      setNumber('')
      toast.success('Table added.')
      refresh()
    },
    onError: (e) => setError(getErrorMessage(e)),
  })
  const renew = useMutation({
    mutationFn: regenerateQr,
    onSuccess: (table) => {
      toast.success(`New QR code created for table ${table.tableNumber}. Print it and replace the old one.`)
      setRenewing(null)
      refresh()
    },
    onError: (e) => {
      toast.error(getErrorMessage(e))
      setRenewing(null)
    },
  })

  function handleAdd(event) {
    event.preventDefault()
    const value = number.trim()
    if (!value) return setError('Enter a table number.')
    if (value.length > 10) return setError('Use 10 characters or fewer.')
    setError('')
    add.mutate(value)
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Tables</h1>
        {query.data?.length > 0 && (
          <Link to="/manager/tables/print" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-6 font-bold text-white hover:bg-paprika-dark">
            Print QR codes
          </Link>
        )}
      </div>

      <form onSubmit={handleAdd} noValidate className="flex items-start gap-3 rounded-2xl border border-line bg-card p-4">
        <div className="flex-1">
          <Input label="New table" placeholder="05" value={number} onChange={(e) => setNumber(e.target.value)} error={error} maxLength={10} />
        </div>
        <Button type="submit" className="mt-7" loading={add.isPending}>
          Add
        </Button>
      </form>

      {query.isPending ? (
        <div role="status" aria-label="Loading tables" className="flex flex-col gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.length === 0 ? (
        <EmptyState title="No tables yet" text="Add a table above, then print its QR code and place it on the table." />
      ) : (
        <ul className="flex flex-col gap-3">
          {query.data.map((table) => (
            <li key={table.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
              <div>
                <b className="font-display text-2xl">Table {table.tableNumber}</b>
                <p className="text-sm text-muted">QR code created {formatDate(table.qrTokenIssuedAt)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setShowing(table)}>
                  Show QR
                </Button>
                <Button variant="ghost" onClick={() => setRenewing(table)}>
                  New QR code
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(showing)} onClose={() => setShowing(null)} title={showing ? `Table ${showing.tableNumber}` : ''}>
        {showing && (
          <div className="flex flex-col items-center gap-4">
            <QRCodeSVG value={tableUrl(showing)} size={220} level="M" />
            <p className="break-all text-center text-sm text-muted">{tableUrl(showing)}</p>
            <Button
              variant="ghost"
              onClick={() => navigator.clipboard?.writeText(tableUrl(showing)).then(() => toast.success('Link copied.'))}
            >
              Copy link
            </Button>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(renewing)}
        title="Create a new QR code?"
        text={`The QR code printed for table ${renewing?.tableNumber ?? ''} will stop working straight away. Customers who scan it will see an error until you print and place the new one.`}
        confirmLabel="Create new code"
        loading={renew.isPending}
        onConfirm={() => renew.mutate(renewing.id)}
        onClose={() => setRenewing(null)}
      />
    </main>
  )
}