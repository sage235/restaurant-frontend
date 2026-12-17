import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const MAX_QTY = 20

export const useCartStore = create(
  persist(
    (set) => ({
      items: [], // { menuItemId, name, price, imageUrl, quantity, notes }
      orderType: 'TAKEAWAY', // DINE_IN | TAKEAWAY | DELIVERY
      tableToken: null,
      tableNumber: null,

      addItem: (item, quantity = 1, notes = '') =>
        set((s) => {
          const existing = s.items.find((i) => i.menuItemId === item.id)
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.menuItemId === item.id
                  ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + quantity), notes: notes || i.notes }
                  : i,
              ),
            }
          }
          return {
            items: [
              ...s.items,
              {
                menuItemId: item.id,
                name: item.name,
                price: item.price,
                imageUrl: item.imageUrl ?? null,
                quantity: Math.min(MAX_QTY, quantity),
                notes,
              },
            ],
          }
        }),

      setQuantity: (menuItemId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.menuItemId !== menuItemId)
              : s.items.map((i) =>
                  i.menuItemId === menuItemId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i,
                ),
        })),

      removeItem: (menuItemId) => set((s) => ({ items: s.items.filter((i) => i.menuItemId !== menuItemId) })),
      clear: () => set({ items: [] }),

      setOrderType: (orderType) => set({ orderType }),

      // Called after scanning a table's QR code. Dine-in becomes the default order type.
      setTable: (tableToken, tableNumber) => set({ tableToken, tableNumber, orderType: 'DINE_IN' }),
      clearTable: () =>
        set((s) => ({
          tableToken: null,
          tableNumber: null,
          orderType: s.orderType === 'DINE_IN' ? 'TAKEAWAY' : s.orderType,
        })),
    }),
    { name: 'smartrestaurant-cart', version: 1 },
  ),
)

export const selectCartCount = (s) => s.items.reduce((n, i) => n + i.quantity, 0)
export const selectCartTotal = (s) => s.items.reduce((sum, i) => sum + i.price * i.quantity, 0)