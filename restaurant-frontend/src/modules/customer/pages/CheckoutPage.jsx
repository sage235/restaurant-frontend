import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import PriceTag from '@/components/shared/PriceTag'
import { createOrder } from '@/api/order.api'
import { getErrorMessage } from '@/api/errors'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { useAuth } from '@/hooks/useAuth'
import { useCartLines } from '@/hooks/useCart'
import { useCartStore } from '@/store/cart.store'
import { useGuestOrdersStore } from '@/store/guestOrders.store'
import { formatPrice } from '@/utils/format'
import { isValidPhone, normalizePhone } from '@/utils/phone'

const NOTES = {
  DINE_IN: 'Your order goes straight to the kitchen and is brought to your table.',
  TAKEAWAY: 'The restaurant confirms your order, then you collect it and pay at the counter.',
  DELIVERY: 'The restaurant confirms your order, then a driver brings it to you.',
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const { lines, total, hasUnavailable, isEmpty } = useCartLines()

  const orderType = useCartStore((s) => s.orderType)
  const tableToken = useCartStore((s) => s.tableToken)
  const tableNumber = useCartStore((s) => s.tableNumber)
  const clearCart = useCartStore((s) => s.clear)
  const clearTable = useCartStore((s) => s.clearTable)

  const savedContact = useGuestOrdersStore((s) => s.contact)
  const addGuestOrder = useGuestOrdersStore((s) => s.addOrder)

  const [name, setName] = useState(savedContact.name)
  const [phone, setPhone] = useState(savedContact.phone)
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState({})
  const placed = useRef(false) // stops the "cart is empty" redirect firing after a successful order

  const place = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      placed.current = true
      if (!isAuthenticated) addGuestOrder(order, { name: name.trim(), phone: normalizePhone(phone) })
      clearCart()
      navigate(`/orders/${order.id}`, { replace: true, state: { order } })
    },
  })

  if (placed.current) return null
  if (isEmpty || hasUnavailable) return <Navigate to="/cart" replace />

  function validate() {
    const next = {}
    if (!isAuthenticated) {
      if (name.trim().length < 2) next.name = 'Please enter your name.'
      if (!isValidPhone(normalizePhone(phone))) next.phone = 'Enter a valid phone number, for example 0788 123 456.'
    }
    if (orderType === 'DELIVERY' && address.trim().length < 5) {
      next.address = 'Please enter your delivery address.'
    }
    return next
  }

  function handleSubmit(event) {
    event.preventDefault()
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length > 0) return

    place.mutate({
      orderType,
      items: lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity, notes: l.notes || null })),
      ...(isAuthenticated ? {} : { guestName: name.trim(), guestPhone: normalizePhone(phone) }),
      ...(orderType === 'DINE_IN' ? { tableQrToken: tableToken } : {}),
      ...(orderType === 'DELIVERY' ? { deliveryAddress: address.trim() } : {}),
    })
  }

  const missingTable = orderType === 'DINE_IN' && !tableToken
  const tableRejected = place.isError && orderType === 'DINE_IN' && /QR/i.test(place.error?.response?.data?.message ?? '')

  return (
    <main className="mx-auto max-w-2xl px-5 pb-10 pt-8">
      <Link to="/cart" className="text-sm font-bold text-paprika underline">
        ← Back to your order
      </Link>
      <h1 className="mt-3 text-4xl font-semibold">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {ORDER_TYPE_LABELS[orderType]}
              {orderType === 'DINE_IN' && tableNumber ? ` · Table ${tableNumber}` : ''}
            </h2>
            <Link to="/cart" className="text-sm font-bold text-paprika underline">
              Change
            </Link>
          </div>
          <p className="mt-1.5 text-sm text-muted">{NOTES[orderType]}</p>
        </section>

        {missingTable && (
          <p role="alert" className="rounded-2xl border border-paprika bg-card p-4 font-bold text-paprika">
            We don't know which table you're at. Scan the QR code on your table again, or choose Takeaway.
          </p>
        )}

        <section className="flex flex-col gap-5 rounded-2xl border border-line bg-card p-5">
          <h2 className="text-xl font-semibold">Your details</h2>
          {isAuthenticated ? (
            <p>
              Ordering as <b>{user.phone}</b>
            </p>
          ) : (
            <>
              <Input
                label="Name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={errors.name}
              />
              <Input
                label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                hint="We'll text you when your order is confirmed and ready."
                error={errors.phone}
              />
            </>
          )}
          {orderType === 'DELIVERY' && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="address" className="text-sm font-bold">
                Delivery address
              </label>
              <textarea
                id="address"
                rows={3}
                maxLength={300}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                aria-invalid={Boolean(errors.address)}
                className={`w-full rounded-xl border-2 bg-card px-4 py-3 outline-none focus:border-paprika ${errors.address ? 'border-paprika' : 'border-line'}`}
              />
              <p className={`text-sm ${errors.address ? 'font-bold text-paprika' : 'text-muted'}`}>
                {errors.address ?? 'Street, house number and a landmark, so the driver can find you.'}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-card p-5">
          <h2 className="text-xl font-semibold">Summary</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {lines.map((l) => (
              <li key={l.menuItemId} className="flex justify-between gap-4">
                <span>
                  {l.quantity} × {l.name}
                </span>
                <span>{formatPrice(l.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-lg">
            <span className="font-bold">Total</span>
            <PriceTag amount={total} className="text-2xl" />
          </div>
        </section>

        {place.isError && (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-paprika bg-card p-4">
            <p className="font-bold text-paprika">{getErrorMessage(place.error)}</p>
            {tableRejected && (
              <Button
                variant="ghost"
                onClick={() => {
                  clearTable()
                  navigate('/cart')
                }}
              >
                Order for takeaway instead
              </Button>
            )}
          </div>
        )}

        <Button type="submit" loading={place.isPending} disabled={missingTable}>
          Place order · {formatPrice(total)}
        </Button>
      </form>
    </main>
  )
}