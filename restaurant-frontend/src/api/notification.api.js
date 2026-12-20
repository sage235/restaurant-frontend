import client from '@/api/client'

export const listMyNotifications = () => client.get('/notifications/mine').then((r) => r.data)
export const markNotificationRead = (id) => client.patch(`/notifications/${id}/read`)