import Badge from '@/components/ui/Badge'
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from '@/constants/orderStatus'

export default function OrderStatusBadge({ status }) {
  return <Badge tone={ORDER_STATUS_TONE[status] ?? 'neutral'}>{ORDER_STATUS_LABELS[status] ?? status}</Badge>
}