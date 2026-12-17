import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { WS_PATH } from '@/config/env'
import { useAuthStore } from '@/store/auth.store'

export function createStompClient() {
  return new Client({
    webSocketFactory: () => new SockJS(WS_PATH),
    // Runs before every (re)connect, so a refreshed token is picked up. Guests send no token,
    // which the backend allows: anyone can connect, and it just never gets a user identity.
    beforeConnect: (client) => {
      const token = useAuthStore.getState().accessToken
      client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {}
    },
    reconnectDelay: 3000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
  })
}