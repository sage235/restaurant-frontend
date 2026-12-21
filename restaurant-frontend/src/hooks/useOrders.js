import { useQuery } from '@tanstack/react-query'
import { getMyOrders } from '@/api/order.api'
import { listOrderReviews } from '@/api/review.api'

export const useMyOrders = () => useQuery({ queryKey: ['orders', 'mine'], queryFn: getMyOrders, retry: 1 })

export const useOrderReviews = (orderId) =>
  useQuery({ queryKey: ['order-reviews', String(orderId)], queryFn: () => listOrderReviews(orderId), retry: false })