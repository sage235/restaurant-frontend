import client from '@/api/client'

// Returns { tableId, tableNumber }
export const resolveTable = (token) =>
  client.get('/tables/resolve', { params: { token } }).then((r) => r.data)

export const listTables = () => client.get('/tables').then((r) => r.data)
export const createTable = (tableNumber) => client.post('/tables', { tableNumber }).then((r) => r.data)
export const regenerateQr = (id) => client.post(`/tables/${id}/regenerate-qr`).then((r) => r.data)