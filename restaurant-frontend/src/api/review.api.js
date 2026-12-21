import client from '@/api/client'

export const createReview = (body) => client.post('/reviews', body).then((r) => r.data)

export const listOrderReviews = (orderId, guestPhone) =>
  client.get(`/orders/${orderId}/reviews`, guestPhone ? { params: { guestPhone } } : undefined).then((r) => r.data)