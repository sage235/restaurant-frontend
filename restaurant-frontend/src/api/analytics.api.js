import client from '@/api/client'

export const getRevenue = (from, to) => client.get('/analytics/revenue', { params: { from, to } }).then((r) => r.data)
export const getKitchenPerformance = (from, to) =>
  client.get('/analytics/kitchen-performance', { params: { from, to } }).then((r) => r.data)
export const getPopularItems = (limit = 5) =>
  client.get('/analytics/popular-items', { params: { limit } }).then((r) => r.data)