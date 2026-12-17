import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { decodeJwt } from '@/utils/jwt'

// Tokens live in localStorage so a refresh keeps you signed in. The trade-off
// is that any XSS bug could read them, so never render unescaped HTML.
export const useAuthStore = create(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null, // { id, phone, roles }

      setSession: ({ accessToken, refreshToken }) => {
        const claims = decodeJwt(accessToken)
        set({
          accessToken,
          refreshToken,
          user: claims ? { id: claims.sub, phone: claims.phone, roles: claims.roles ?? [] } : null,
        })
      },

      clearSession: () => set({ accessToken: null, refreshToken: null, user: null }),
    }),
    { name: 'smartrestaurant-auth' },
  ),
)