import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import { lookupGuestOrder } from '@/api/order.api'
import { getErrorMessage } from '@/api/errors'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { useGuestOrdersStore } from '@/store/guestOrders.store'
import { formatDate } from '@/utils/format'
import { isValidPhone, normalizePhone } from '@/utils/phone'

export default function GuestLookupPage() {
  const navigate = useNavigate()
  const recent = useGuestOrdersStore((s) => s.orders)
  const contact = useGuestOrdersStore((s) => s.contact)
  const addOrder = useGuestOrdersStore((s) => s.addOrder)

  const [orderNumber, setOrderNumber] = useState('')
  const [phone, setPhone] = useState(contact.phone)
  const [errors, setErrors] = useState({})

  const lookup = useMutation({
    mutationFn: () => lookupGuestOrder(orderNumber.trim(), normalizePhone(phone)),
    onSuccess: (order) => {
      addOrder(order, { name: order.guestName ?? contact.name, phone: order.guestPhone })
      navigate(`/orders/${order.id}`, { state: { order } })
    },
  })

  function handleSubmit(event) {
    event.preventDefault()
    const next = {}
    if (orderNumber.trim().length < 4) next.orderNumber = 'Enter your order number, for example ORD-ABC123.'
    if (!isValidPhone(normalizePhone(phone))) next.phone = 'Enter the phone number you used when ordering.'
    setErrors(next)
    if (Object.keys(next).length === 0) lookup.mutate()
  }

  return (
    <main className="mx-auto max-w-md px-5 pb-10 pt-10">
      <h1 className="text-4xl font-semibold">Find your order</h1>
      <p className="mt-2 text-muted">Enter the order number from your confirmation and the phone number you ordered with.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-5 rounded-3xl border border-line bg-card p-6">
        <Input
          label="Order number"
          autoCapitalize="characters"
          placeholder="ORD-ABC123"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          error={errors.orderNumber}
        />
        <Input
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0788 123 456"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={errors.phone}
        />
        {lookup.isError && (
          <p role="alert" className="font-bold text-paprika">
            {getErrorMessage(lookup.error)}
          </p>
        )}
        <Button type="submit" loading={lookup.isPending}>
          Find my order
        </Button>
      </form>

      {recent.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">On this device</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {recent.map((o) => (
              <li key={o.orderId}>
                <Link
                  to={`/orders/${o.orderId}`}
                  className="flex items-center justify-between rounded-xl border border-line bg-card px-4 py-3 hover:border-paprika"
                >
                  <span>
                    <b>{o.orderNumber}</b>
                    <span className="block text-sm text-muted">
                      {ORDER_TYPE_LABELS[o.orderType]} · {formatDate(o.createdAt)}
                    </span>
                  </span>
                  <span className="text-sm font-bold text-paprika">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}