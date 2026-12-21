import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { reportShortage, restockItem } from '@/api/inventory.api'
import { getErrorMessage } from '@/api/errors'
import { useMenuItems } from '@/hooks/useMenu'
import { toast } from '@/store/toast.store'

const QUICK_REASONS = ['Ran out of an ingredient', 'Quality problem', 'Equipment problem']

export default function ReportShortageModal({ open, onClose }) {
  const queryClient = useQueryClient()
  const { data: items = [], refetch } = useMenuItems()
  const [itemId, setItemId] = useState('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (open) refetch() // always show the current state of the menu
  }, [open, refetch])

  const available = items.filter((i) => i.available)
  const unavailable = items.filter((i) => !i.available)
  const refreshMenu = () => queryClient.invalidateQueries({ queryKey: ['menu-items'] })

  const report = useMutation({
    mutationFn: () => reportShortage(itemId, reason.trim()),
    onSuccess: () => {
      toast.success('Marked as unavailable. The manager has been told.')
      setItemId('')
      setReason('')
      refreshMenu()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

    const refreshMenu = () => {
    queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    queryClient.invalidateQueries({ queryKey: ['inventory'] })
  }

  const restock = useMutation({
    mutationFn: restockItem,
    onSuccess: () => {
      toast.success('Back on the menu.')
      refreshMenu()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  function handleSubmit(event) {
    event.preventDefault()
    if (itemId && reason.trim()) report.mutate()
  }

  return (
    <Modal open={open} onClose={onClose} title="Report a shortage">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="shortage-item" className="text-sm font-bold">
            Dish
          </label>
          <select
            id="shortage-item"
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className="min-h-12 rounded-xl border-2 border-line bg-card px-3 outline-none focus:border-paprika"
          >
            <option value="">Choose a dish</option>
            {available.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>
        <Input label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={255} />
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className="min-h-11 rounded-full border border-ink/30 px-4 text-sm font-bold hover:border-ink"
            >
              {r}
            </button>
          ))}
        </div>
        <Button type="submit" loading={report.isPending} disabled={!itemId || !reason.trim()}>
          Mark as unavailable
        </Button>
      </form>

      {unavailable.length > 0 && (
        <section className="flex flex-col gap-2 border-t border-line pt-4">
          <h3 className="text-lg font-semibold">Currently unavailable</h3>
          <ul className="flex flex-col gap-2">
            {unavailable.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3">
                <span>
                  <b>{i.name}</b>
                  {i.unavailableReason && <span className="block text-sm text-muted">{i.unavailableReason}</span>}
                </span>
                <Button
                  variant="ghost"
                  className="min-h-11 px-4 text-sm"
                  loading={restock.isPending && restock.variables === i.id}
                  onClick={() => restock.mutate(i.id)}
                >
                  Restock
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Modal>
  )
}

        <Select label="Dish" value={itemId} onChange={(e) => setItemId(e.target.value)}>
          <option value="">Choose a dish</option>
          {available.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </Select>