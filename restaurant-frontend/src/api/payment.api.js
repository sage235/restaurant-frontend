import client from '@/api/client'

const withGuest = (guestPhone) => (guestPhone ? { params: { guestPhone } } : undefined)

// Returns { id, orderId, provider, status, amount, customerInstructions, ... }
export const initiatePayment = (orderId, { provider, phone }, guestPhone) =>
  client.post(`/payments/${orderId}/initiate`, { provider, phone }, withGuest(guestPhone)).then((r) => r.data)

export const getPaymentStatus = (orderId, guestPhone) =>
  client.get(`/payments/${orderId}/status`, withGuest(guestPhone)).then((r) => r.data)

// Staff only: records that the customer paid in person.
export const recordCashPayment = (orderId) => client.post(`/payments/${orderId}/record-cash`).then((r) => r.data)