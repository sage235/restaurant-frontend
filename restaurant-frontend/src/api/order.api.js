import client from '@/api/client'

// Public endpoint. If a token is present the backend links the order to that account;
// otherwise guestName and guestPhone are required.
export const createOrder = (payload) => client.post('/orders', payload).then((r) => r.data)