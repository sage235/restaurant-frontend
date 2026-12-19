import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createStompClient } from '@/realtime/stompClient'

export const WebSocketContext = createContext(null)

export default function WebSocketProvider({ children }) {
  const clientRef = useRef(null)
  const handlers = useRef(new Map()) // destination -> Set of callbacks
  const subs = useRef(new Map()) // destination -> STOMP subscription
  const idleTimer = useRef(null)
  const [status, setStatus] = useState('idle') // idle | connecting | connected | disconnected
  const [connectionCount, setConnectionCount] = useState(0)

  const attach = useCallback((destination) => {
    const client = clientRef.current
    if (!client?.connected || subs.current.has(destination)) return
    subs.current.set(
      destination,
            client.subscribe(destination, (message) => {
        let payload
        try {
          payload = JSON.parse(message.body)
        } catch {
          payload = message.body // some topics (kitchen, manager, server) send plain text
        }
        handlers.current.get(destination)?.forEach((callback) => callback(payload))
      }),
    )
  }, [])

  const ensureConnected = useCallback(() => {
    let client = clientRef.current
    if (!client) {
      client = createStompClient()
      client.onConnect = () => {
        subs.current.clear() // the old subscriptions died with the old connection
        handlers.current.forEach((_, destination) => attach(destination))
        setStatus('connected')
        setConnectionCount((n) => n + 1)
      }
      client.onWebSocketClose = () => setStatus((s) => (s === 'idle' ? s : 'disconnected'))
      client.onStompError = () => setStatus('disconnected')
      clientRef.current = client
    }
    if (!client.active) {
      setStatus('connecting')
      client.activate()
    }
  }, [attach])

  const subscribe = useCallback(
    (destination, callback) => {
      clearTimeout(idleTimer.current)
      let callbacks = handlers.current.get(destination)
      if (!callbacks) {
        callbacks = new Set()
        handlers.current.set(destination, callbacks)
      }
      callbacks.add(callback)
      ensureConnected()
      attach(destination)

      return () => {
        const current = handlers.current.get(destination)
        current?.delete(callback)
        if (current && current.size === 0) {
          handlers.current.delete(destination)
          try {
            subs.current.get(destination)?.unsubscribe()
          } catch {
            // the connection is already closed, so there is nothing to unsubscribe from
          }
          subs.current.delete(destination)
        }
        if (handlers.current.size === 0) {
          // Wait a moment before disconnecting so moving between pages doesn't reconnect.
          idleTimer.current = setTimeout(() => {
            clientRef.current?.deactivate()
            setStatus('idle')
          }, 2000)
        }
      }
    },
    [ensureConnected, attach],
  )

  useEffect(
    () => () => {
      clearTimeout(idleTimer.current)
      clientRef.current?.deactivate()
    },
    [],
  )

  const value = useMemo(() => ({ status, connectionCount, subscribe }), [status, connectionCount, subscribe])
  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>
}