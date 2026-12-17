export const ORDER_TYPES = { DINE_IN: 'DINE_IN', TAKEAWAY: 'TAKEAWAY', DELIVERY: 'DELIVERY' }

export const ORDER_TYPE_LABELS = {
  DINE_IN: 'Dine in',
  TAKEAWAY: 'Takeaway',
  DELIVERY: 'Delivery',
}

export const ORDER_STATUS_LABELS = {
  PENDING: 'Waiting for the restaurant',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Being prepared',
  READY: 'Ready',
  SERVED: 'Served',
  PICKED_UP: 'Picked up',
  DELIVERED: 'Delivered',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REJECTED: 'Not accepted',
}

// neutral | warm | good | bad  (see components/ui/Badge.jsx)
export const ORDER_STATUS_TONE = {
  PENDING: 'warm',
  CONFIRMED: 'neutral',
  PREPARING: 'warm',
  READY: 'good',
  SERVED: 'good',
  PICKED_UP: 'good',
  DELIVERED: 'good',
  COMPLETED: 'good',
  CANCELLED: 'bad',
  REJECTED: 'bad',
}