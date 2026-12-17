import { formatPrice } from '@/utils/format'

export default function PriceTag({ amount, className = '' }) {
  return <span className={`font-bold ${className}`}>{formatPrice(amount)}</span>
}