import { useEffect, useRef } from 'react'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { listOrdersByStatus, markReady, startPreparing } from '@/api/order.api'
import { getErrorMessage } from '@/api/errors'
import { topics } from '@/constants/topics'
import { useTopic } from '@/realtime/useTopic'
import { toast } from '@/store/toast.store'

export const KITCHEN_STATUSES = ['CONFIRMED', 'PREPARING', 'READY']
const keyFor = (status) => ['orders', 'status', status]
const dueTime = (o) => new Date(o.estimatedReadyAt ?? o.createdAt).getTime()

export function useKitchenBoard() {
  const queryClient = useQueryClient()

  const results = useQueries({
    queries: KITCHEN_STATUSES.map((status) => ({
      queryKey: keyFor(status),
      queryFn: () => listOrdersByStatus(status),
      refetchInterval: 20_000, // the backend only pushes some changes, so check regularly too
      retry: 1,
    })),
  })

  const columns = {}
  KITCHEN_STATUSES.forEach((status, i) => {
    columns[status] = [...(results[i].data ?? [])].sort((a, b) => dueTime(a) - dueTime(b)) // most urgent first
  })

  const refetchAll = () => queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })

  // Moves an order between columns straight away, without waiting for a refetch.
  const place = (order) => {
    KITCHEN_STATUSES.forEach((status) => {
      queryClient.setQueryData(keyFor(status), (old = []) => {
        const without = old.filter((o) => o.id !== order.id)
        return order.status === status ? [...without, order] : without
      })
    })
  }

  // Usually a conflict, for example a manager cancelled the order a moment ago.
  const onError = (error) => {
    toast.error(getErrorMessage(error))
    refetchAll()
  }

  const start = useMutation({ mutationFn: startPreparing, onSuccess: place, onError })
  const ready = useMutation({ mutationFn: markReady, onSuccess: place, onError })

  const { status: socketStatus, connectionCount } = useTopic(topics.kitchen, (message) => {
    if (typeof message === 'string') toast.success(message)
    refetchAll()
  })

  // After a reconnect, catch up on anything missed.
  const seen = useRef(connectionCount)
  useEffect(() => {
    if (connectionCount > seen.current) {
      seen.current = connectionCount
      queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
    }
  }, [connectionCount, queryClient])

  return {
    columns,
    isLoading: results.every((r) => r.isPending),
    error: results.find((r) => r.isError && !r.data)?.error ?? null,
    refetchAll,
    live: socketStatus === 'connected',
    startPreparing: start.mutate,
    markReady: ready.mutate,
    busyId: start.isPending ? start.variables : ready.isPending ? ready.variables : null,
  }
}