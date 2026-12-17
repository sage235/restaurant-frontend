import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const MAX_ORDERS = 10

// Remembers a guest's recent orders on this device, because a guest has no account to list them.
// The phone number is stored in the browser, so this is a convenience for the person holding
// the device, not a secret: don't use it on a shared computer without signing out of the browser.
export const useGuestOrdersStore = create(
  persist(
    (set) => ({
      orders: [], // { orderId, orderNumber, orderType, guestPhone, createdAt }
      contact: { name: '', phone: '' }, // prefills the next checkout

      addOrder: (order, contact) =>
        set((s) => ({
          orders: [
            {
              orderId: order.id,
              orderNumber: order.orderNumber,
              orderType: order.orderType,
              guestPhone: order.guestPhone,
              createdAt: order.createdAt,
            },
            ...s.orders.filter((o) => o.orderId !== order.id),
          ].slice(0, MAX_ORDERS),
          contact,
        })),

      forgetAll: () => set({ orders: [], contact: { name: '', phone: '' } }),
    }),
    { name: 'smartrestaurant-guest-orders', version: 1 },
  ),
)