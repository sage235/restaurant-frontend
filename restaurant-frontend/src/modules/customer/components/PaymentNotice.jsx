import { Link } from 'react-router-dom'
import { formatPrice } from '@/utils/format'

function Box({ title, children, action }) {
  return (
    <section className="flex flex-col items-start gap-2 rounded-2xl border border-line bg-card p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-muted">{children}</p>
      {action}
    </section>
  )
}

export default function PaymentNotice({ order }) {
  const closed = ['CANCELLED', 'REJECTED'].includes(order.status)

  if (order.paymentStatus === 'PAID') {
    return <Box title="Paid">{formatPrice(order.totalAmount)} received. Thank you.</Box>
  }
  if (order.paymentStatus === 'REFUNDED') {
    return <Box title="Refund">The restaurant will return your payment. Contact them if you haven't received it.</Box>
  }
  if (closed) return null

  if (order.orderType === 'DELIVERY') {
    return (
      <Box
        title="Payment needed"
        action={
          <Link
            to={`/orders/${order.id}/pay`}
            className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white transition-colors hover:bg-paprika-dark"
          >
            Pay {formatPrice(order.totalAmount)}
          </Link>
        }
      >
        Pay online with MTN MoMo, Airtel Money or Orange Money.
      </Box>
    )
  }

  return (
    <Box title="Payment">
      {order.orderType === 'TAKEAWAY'
        ? 'Pay at the counter when you collect your order.'
        : 'Pay at your table when you ask for the bill.'}
    </Box>
  )
}