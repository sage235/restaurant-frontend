import { useEffect, useRef } from 'react'
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import { acceptDelivery, confirmDelivery, listMyDeliveries } from '@/api/delivery.api'
import { getOrder } from '@/api/order.api'
import { getErrorMessage } from '@/api/errors'
import { topics } from '@/constants/topics'
import { useTopic } from '@/realtime/useTopic'
import { toast } from '@/store/toast.store'

const KEY = ['deliveries', 'mine']

export function useDriverBoard() {
  const queryClient = useQueryClient()

  const deliveriesQuery = useQuery({
    queryKey: KEY,
    queryFn: listMyDeliveries,
    refetchInterval: 20_000, // the backend's driver push only reaches a driver who is connected
    retry: 1,
  })
  const deliveries = deliveriesQuery.data ?? []

  // The delivery record has no address or phone, so each order is loaded for those.
  const orderResults = useQueries({
    queries: deliveries.map((d) => ({
      queryKey: ['order', String(d.orderId)],
      queryFn: () => getOrder(d.orderId),
      staleTime: 60_000,
      retry: 1,
    })),
  })
  const ordersById = {}
  deliveries.forEach((d, i) => {
    ordersById[d.orderId] = orderResults[i]?.data
  })

  const replace = (updated) => {
    queryClient.setQueryData(KEY, (old) => old?.map((d) => (d.id === updated.id ? updated : d)))
    queryClient.invalidateQueries({ queryKey: ['order', String(updated.orderId)] })
  }

  const accept = useMutation({
    mutationFn: acceptDelivery,
    onSuccess: replace,
    onError: (e) => {
      toast.error(getErrorMessage(e))
      queryClient.invalidateQueries({ queryKey: KEY })
    },
  })
  // The caller shows a wrong-code error next to the input, so there is no toast here.
  const confirm = useMutation({ mutationFn: confirmDelivery, onSuccess: replace })

  const refetch = () => queryClient.invalidateQueries({ queryKey: KEY })
  const { status: socketStatus, connectionCount } = useTopic(topics.myNotifications, (message) => {
    if (typeof message === 'string') toast.success(message)
    refetch()
  })

  const seen = useRef(connectionCount)
  useEffect(() => {
    if (connectionCount > seen.current) {
      seen.current = connectionCount
      queryClient.invalidateQueries({ queryKey: KEY })
    }
  }, [connectionCount, queryClient])

  return {
    active: deliveries.filter((d) => d.status !== 'DELIVERED').sort((a, b) => new Date(a.assignedAt) - new Date(b.assignedAt)),
    done: deliveries
      .filter((d) => d.status === 'DELIVERED')
      .sort((a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt))
      .slice(0, 5),
    ordersById,
    isLoading: deliveriesQuery.isPending,
    error: deliveriesQuery.isError && !deliveriesQuery.data ? deliveriesQuery.error : null,
    refetch,
    live: socketStatus === 'connected',
    accept: accept.mutate,
    confirm: confirm.mutate,
    acceptingId: accept.isPending ? accept.variables : null,
    confirmingId: confirm.isPending ? confirm.variables?.id : null,
  }
}