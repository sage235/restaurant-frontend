import client from '@/api/client'

// Returns { tableId, tableNumber }
export const resolveTable = (token) =>
  client.get('/tables/resolve', { params: { token } }).then((r) => r.data)