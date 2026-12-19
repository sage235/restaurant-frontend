import { useEffect, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getOrder } from '@/api/order.api'
import { topics } from '@/constants/topics'
import { useAuth } from '@/hooks/useAuth'
import { useGuestAccess } from '@/hooks/useGuestAccess'
import { useTopic } from '@/realtime/useTopic'

const FINISHED = new Set(['COMPLETED', 'CANCELLED', 'REJECTED'])

export function useOrderTracking(orderId, initialOrder) {
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuth()
  const { guestPhone } = useGuestAccess(orderId)
  const canTry = isAuthenticated || Boolean(guestPhone)
  const queryKey = ['order', String(orderId)]
  const socketUp = useRef(false)
  const [lastMessage, setLastMessage] = useState(null)

  const query = useQuery({
    queryKey,
    queryFn: () => getOrder(orderId, guestPhone),
    enabled: canTry,
    placeholderData: initialOrder && String(initialOrder.id) === String(orderId) ? initialOrder : undefined,
    retry: (count, error) => !error.response && count < 2, // 403/404 won't improve by retrying
    // Fallback: if the socket is down, check every 15 seconds until the order is finished.
    refetchInterval: (q) => {
      const order = q.state.data
      if (!order || FINISHED.has(order.status)) return false
      return socketUp.current ? false : 15_000
    },
  })

  const order = query.data
  const { refetch } = query

   const { status: socketStatus, connectionCount } = useTopic(order ? topics.order(orderId) : null, (payload) => {
    setLastMessage(payload.message)
    queryClient.invalidateQueries({ queryKey })
    queryClient.invalidateQueries({ queryKey: ['delivery-code', String(orderId)] })
  })

  const { status: socketStatus, connectionCount } = useTopic(order ? topics.order(orderId) : null, (payload) => {
    setLastMessage(payload.message)
    queryClient.invalidateQueries({ queryKey })
  })
  socketUp.current = socketStatus === 'connected'

  // Anything that happened between the first fetch and the socket connecting, or while it was
  // down, is picked up by a refetch whenever the connection count goes up.
  const seenConnections = useRef(connectionCount)
  useEffect(() => {
    if (connectionCount > seenConnections.current) {
      seenConnections.current = connectionCount
      refetch()
    }
  }, [connectionCount, refetch])

  return { ...query, order, canTry, guestPhone, live: socketStatus === 'connected', lastMessage, queryKey }
}