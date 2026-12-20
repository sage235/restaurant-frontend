import { useQuery, useQueryClient } from '@tanstack/react-query'
import { listMyNotifications, markNotificationRead } from '@/api/notification.api'

export const NOTIFICATIONS_KEY = ['notifications', 'mine']

export const useNotifications = () =>
  useQuery({ queryKey: NOTIFICATIONS_KEY, queryFn: listMyNotifications, refetchInterval: 60_000, retry: 1 })

export function useMarkRead() {
  const queryClient = useQueryClient()
  return async (ids) => {
    await Promise.all(ids.map((id) => markNotificationRead(id)))
    queryClient.setQueryData(NOTIFICATIONS_KEY, (old) => old?.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)))
  }
}