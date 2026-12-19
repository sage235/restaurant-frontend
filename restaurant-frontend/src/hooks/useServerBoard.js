import { useEffect, useRef } from 'react'
import { useMutation, useQueries, useQueryClient } from '@tanstack/react-query'
import { listOrdersByStatus, pickUpOrder, serveOrder } from '@/api/order.api'
import { recordCashPayment } from '@/api/payment.api'
import { getErrorMessage } from '@/api/errors'
import { topics } from '@/constants/topics'
import { orderStatusKey, patchOrder, placeOrder } from '@/hooks/orderCache'
import { useTopic } from '@/realtime/useTopic'
import { toast } from '@/store/toast.store'

const STATUSES = ['READY', 'SERVED', 'PICKED_UP']
const oldestFirst = (a, b) => new Date(a.createdAt) - new Date(b.createdAt)

export function useServerBoard() {
  const queryClient = useQueryClient()

  const results = useQueries({
    queries: STATUSES.map((status) => ({
      queryKey: orderStatusKey(status),
      queryFn: () => listOrdersByStatus(status),
      refetchInterval: 20_000, // takeaway orders becoming ready send no live message to servers
      retry: 1,
    })),
  })
  const [ready, served, pickedUp] = results.map((r) => r.data ?? [])

  const refetchAll = () => queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
  const onError = (error) => {
    toast.error(getErrorMessage(error))
    refetchAll()
  }
  const place = (order) => placeOrder(queryClient, order, STATUSES)

  const serve = useMutation({ mutationFn: serveOrder, onSuccess: place, onError })
  const pickUp = useMutation({ mutationFn: pickUpOrder, onSuccess: place, onError })
  const cash = useMutation({
    mutationFn: recordCashPayment,
    onSuccess: (_payment, orderId) => {
      patchOrder(queryClient, orderId, { paymentStatus: 'PAID' }, STATUSES)
      toast.success('Payment recorded.')
    },
    onError,
  })

  const { status: socketStatus, connectionCount } = useTopic(topics.server, (message) => {
    if (typeof message === 'string') toast.success(message)
    refetchAll()
  })

  const seen = useRef(connectionCount)
  useEffect(() => {
    if (connectionCount > seen.current) {
      seen.current = connectionCount
      queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
    }
  }, [connectionCount, queryClient])

  const busy = serve.isPending ? serve.variables : pickUp.isPending ? pickUp.variables : cash.isPending ? cash.variables : null

  return {
    toServe: ready.filter((o) => o.orderType === 'DINE_IN').sort(oldestFirst),
    toHandOver: ready.filter((o) => o.orderType === 'TAKEAWAY').sort(oldestFirst),
    awaitingPayment: [...served, ...pickedUp].filter((o) => o.paymentStatus === 'PENDING').sort(oldestFirst),
    isLoading: results.every((r) => r.isPending),
    error: results.find((r) => r.isError && !r.data)?.error ?? null,
    refetchAll,
    live: socketStatus === 'connected',
    serve: serve.mutate,
    pickUp: pickUp.mutate,
    recordCash: cash.mutate,
    busyId: busy,
  }
}