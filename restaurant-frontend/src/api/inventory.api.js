import client from '@/api/client'

export const reportShortage = (menuItemId, reason) =>
  client.post(`/inventory/${menuItemId}/report-shortage`, { reason }).then((r) => r.data)

export const restockItem = (menuItemId) => client.post(`/inventory/${menuItemId}/restock`).then((r) => r.data)

export const listUnavailable = () => client.get('/inventory/unavailable').then((r) => r.data)