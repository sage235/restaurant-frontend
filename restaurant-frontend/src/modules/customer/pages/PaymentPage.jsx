import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Skeleton from '@/components/ui/Skeleton'
import PriceTag from '@/components/shared/PriceTag'
import { getOrder } from '@/api/order.api'
import { getPaymentStatus, initiatePayment } from '@/api/payment.api'
import { getErrorMessage } from '@/api/errors'
import { PAYMENT_PROVIDERS } from '@/constants/paymentProviders'
import { useAuth } from '@/hooks/useAuth'
import { useGuestAccess } from '@/hooks/useGuestAccess'
import { isValidPhone, normalizePhone } from '@/utils/phone'

const WAIT_LIMIT_MS = 3 * 60 * 1000

function Shell({ children }) {
  return <main className="mx-auto max-w-lg px-5 pb-10 pt-8">{children}</main>
}

export default function PaymentPage() {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const { isAuthenticated, user } = useAuth()
  const { guestPhone } = useGuestAccess(id)
  const canTry = isAuthenticated || Boolean(guestPhone)

  const [provider, setProvider] = useState('')
  const [phone, setPhone] = useState(guestPhone ?? user?.phone ?? '')
  const [fieldError, setFieldError] = useState('')
  const [attempt, setAttempt] = useState(null)
  const [timedOut, setTimedOut] = useState(false)

  const orderQuery = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrder(id, guestPhone),
    enabled: canTry,
    retry: false,
  })
  const order = orderQuery.data

  const statusQuery = useQuery({
    queryKey: ['payment', id],
    queryFn: () => getPaymentStatus(id, guestPhone),
    enabled: Boolean(attempt),
    retry: false,
    // Payment confirmation comes from the provider, not from us, so we check every 3 seconds.
    refetchInterval: (q) => (q.state.data && q.state.data.status !== 'PENDING' ? false : 3000),
  })
  const status = statusQuery.data?.status ?? attempt?.status

  const start = useMutation({
    mutationFn: () => initiatePayment(id, { provider, phone: normalizePhone(phone) }, guestPhone),
    onSuccess: (payment) => {
      queryClient.removeQueries({ queryKey: ['payment', id] }) // forget the result of any earlier attempt
      setTimedOut(false)
      setAttempt(payment)
    },
  })

  // Stop pretending to wait forever if nothing happens.
  useEffect(() => {
    if (!attempt || status !== 'PENDING') return undefined
    const timer = setTimeout(() => setTimedOut(true), WAIT_LIMIT_MS)
    return () => clearTimeout(timer)
  }, [attempt, status])

  // Make the tracking page show "Paid" straight away.
  useEffect(() => {
    if (status === 'PAID') queryClient.invalidateQueries({ queryKey: ['order', id] })
  }, [status, id, queryClient])

  function handleSubmit(event) {
    event.preventDefault()
    if (!provider) return setFieldError('Choose how you want to pay.')
    if (!isValidPhone(normalizePhone(phone))) return setFieldError('Enter the phone number linked to your mobile money account.')
    setFieldError('')
    start.mutate()
  }

  const blocked = !canTry || (orderQuery.isError && [403, 404].includes(orderQuery.error?.response?.status))
  if (blocked) {
    return (
      <Shell>
        <h1 className="text-3xl font-semibold">We can't open this order here</h1>
        <p className="mt-2 text-muted">Use the order number and phone number you ordered with.</p>
        <Link to="/track" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
          Find my order
        </Link>
      </Shell>
    )
  }
  if (orderQuery.isPending || !order) {
    return (
      <Shell>
        <div role="status" aria-label="Loading" className="flex flex-col gap-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </Shell>
    )
  }
  if (order.orderType !== 'DELIVERY') return <Navigate to={`/orders/${id}`} replace />

  const back = (
    <Link to={`/orders/${id}`} className="text-sm font-bold text-paprika underline">
      ← Back to your order
    </Link>
  )

  if (status === 'PAID' || order.paymentStatus === 'PAID') {
    return (
      <Shell>
        <h1 className="text-4xl font-semibold">Payment received</h1>
        <p className="mt-2 text-lg text-muted">Thank you. The restaurant can see that you've paid.</p>
        <Link to={`/orders/${id}`} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
          Follow my order
        </Link>
      </Shell>
    )
  }
  if (['CANCELLED', 'REJECTED'].includes(order.status)) {
    return (
      <Shell>
        {back}
        <h1 className="mt-3 text-3xl font-semibold">This order is closed</h1>
        <p className="mt-2 text-muted">There is nothing to pay.</p>
      </Shell>
    )
  }

  if (attempt && status === 'FAILED') {
    return (
      <Shell>
        {back}
        <h1 className="mt-3 text-3xl font-semibold">The payment didn't go through</h1>
        <p className="mt-2 text-muted">You haven't been charged for this attempt. You can try again or use another provider.</p>
        <Button className="mt-5" onClick={() => setAttempt(null)}>
          Try again
        </Button>
      </Shell>
    )
  }

  if (attempt) {
    return (
      <Shell>
        {back}
        <h1 className="mt-3 text-3xl font-semibold">Approve the payment</h1>
        <p className="mt-3 rounded-2xl border border-line bg-card p-5 leading-relaxed">
          {attempt.customerInstructions ?? 'Check your phone and approve the payment request.'}
        </p>
        <div role="status" className="mt-5 flex items-center gap-3 text-muted">
          <span className="skeleton h-3 w-3 rounded-full" />
          {timedOut ? "We haven't heard back yet." : 'Waiting for confirmation…'}
        </div>
        {timedOut && (
          <Button variant="ghost" className="mt-4" onClick={() => setAttempt(null)}>
            Start again
          </Button>
        )}
      </Shell>
    )
  }

  return (
    <Shell>
      {back}
      <h1 className="mt-3 text-4xl font-semibold">Pay for your order</h1>
      <p className="mt-2 text-lg">
        Order {order.orderNumber} · <PriceTag amount={order.totalAmount} />
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-6">
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2 text-sm font-bold">Pay with</legend>
          {PAYMENT_PROVIDERS.map((p) => (
            <label
              key={p.id}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 bg-card px-4 ${
                provider === p.id ? 'border-paprika' : 'border-line'
              }`}
            >
              <input
                type="radio"
                name="provider"
                value={p.id}
                checked={provider === p.id}
                onChange={() => setProvider(p.id)}
                className="h-5 w-5 accent-paprika"
              />
              <span className="font-bold">{p.name}</span>
            </label>
          ))}
        </fieldset>

        <Input
          label="Mobile money number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          hint="The payment request is sent to this number."
        />

        {(fieldError || start.isError) && (
          <p role="alert" className="font-bold text-paprika">
            {fieldError || getErrorMessage(start.error)}
          </p>
        )}
        <Button type="submit" loading={start.isPending}>
          Send payment request
        </Button>
      </form>
    </Shell>
  )
}