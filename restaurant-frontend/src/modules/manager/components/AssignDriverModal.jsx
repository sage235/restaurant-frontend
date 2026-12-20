import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { listStaff } from '@/api/user.api'
import { assignDriver } from '@/api/delivery.api'
import { getErrorMessage } from '@/api/errors'
import { toast } from '@/store/toast.store'

export default function AssignDriverModal({ order, deliveries, onClose }) {
  const queryClient = useQueryClient()
  const [driverId, setDriverId] = useState('')
  const { data: staff = [], isPending } = useQuery({ queryKey: ['staff'], queryFn: listStaff, staleTime: 60_000, enabled: Boolean(order) })

  const drivers = staff.filter((u) => u.active && u.roles.includes('DRIVER'))
  const activeCount = (id) => deliveries.filter((d) => d.driverId === id && d.status !== 'DELIVERED').length

  const assign = useMutation({
    mutationFn: () => assignDriver({ orderId: order.id, driverId: Number(driverId) }),
    onSuccess: () => {
      toast.success('Driver assigned. They have been notified.')
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
      queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
      setDriverId('')
      onClose()
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <Modal open={Boolean(order)} onClose={onClose} title={`Assign a driver${order ? ` · ${order.orderNumber}` : ''}`}>
      {order && <p className="text-muted">{order.deliveryAddress}</p>}
      {isPending ? (
        <p className="text-muted">Loading drivers…</p>
      ) : drivers.length === 0 ? (
        <p className="font-bold">No active drivers yet. Add one under Staff.</p>
      ) : (
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Driver</legend>
          {drivers.map((d) => (
            <label
              key={d.id}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 ${driverId === String(d.id) ? 'border-paprika' : 'border-line'}`}
            >
              <input type="radio" name="driver" value={d.id} checked={driverId === String(d.id)} onChange={() => setDriverId(String(d.id))} className="h-5 w-5 accent-paprika" />
              <span className="flex-1">
                <b>{d.fullName ?? d.phone}</b>
                <span className="block text-sm text-muted">{activeCount(d.id)} active deliveries</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <Button loading={assign.isPending} disabled={!driverId} onClick={() => assign.mutate()}>
        Assign driver
      </Button>
    </Modal>
  )
}