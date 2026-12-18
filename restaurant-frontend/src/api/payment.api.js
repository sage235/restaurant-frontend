import client from '@/api/client'

const withGuest = (guestPhone) => (guestPhone ? { params: { guestPhone } } : undefined)

// Returns { id, orderId, provider, status, amount, customerInstructions, ... }
export const initiatePayment = (orderId, { provider, phone }, guestPhone) =>
  client.post(`/payments/${orderId}/initiate`, { provider, phone }, withGuest(guestPhone)).then((r) => r.data)

export const getPaymentStatus = (orderId, guestPhone) =>
  client.get(`/payments/${orderId}/status`, withGuest(guestPhone)).then((r) => r.data)