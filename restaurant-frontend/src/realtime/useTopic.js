import { useContext, useEffect, useRef } from 'react'
import { WebSocketContext } from '@/realtime/WebSocketProvider'

// Pass destination = null to stay unsubscribed (for example until the order has loaded).
export function useTopic(destination, onMessage) {
  const ctx = useContext(WebSocketContext)
  const latest = useRef(onMessage)
  const subscribe = ctx?.subscribe

  useEffect(() => {
    latest.current = onMessage
  })

  useEffect(() => {
    if (!destination || !subscribe) return undefined
    return subscribe(destination, (payload) => latest.current?.(payload))
  }, [destination, subscribe])

  return { status: ctx?.status ?? 'idle', connectionCount: ctx?.connectionCount ?? 0 }
}