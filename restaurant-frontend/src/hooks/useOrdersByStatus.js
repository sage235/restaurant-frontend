import { useQueries, useQuery } from '@tanstack/react-query'
import { listOrdersByStatus } from '@/api/order.api'
import { orderStatusKey } from '@/hooks/orderCache'

export const useOrdersByStatus = (status, { interval = 20_000 } = {}) =>
  useQuery({
    queryKey: orderStatusKey(status),
    queryFn: () => listOrdersByStatus(status),
    refetchInterval: interval,
    retry: 1,
  })

// Total number of orders across several statuses. It shares its cache with the lists themselves.
export function useOrderCount(statuses) {
  const results = useQueries({
    queries: statuses.map((status) => ({
      queryKey: orderStatusKey(status),
      queryFn: () => listOrdersByStatus(status),
      refetchInterval: 20_000,
      retry: 1,
    })),
  })
  return {
    total: results.reduce((sum, r) => sum + (r.data?.length ?? 0), 0),
    isLoading: results.every((r) => r.isPending),
  }
}