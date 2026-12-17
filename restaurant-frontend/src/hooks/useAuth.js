import { useAuthStore } from '@/store/auth.store'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const login = useAuthStore((s) => s.setSession)
  const logout = useAuthStore((s) => s.clearSession)

  return {
    user,
    isAuthenticated: Boolean(user),
    roles: user?.roles ?? [],
    hasRole: (...wanted) => wanted.some((role) => user?.roles?.includes(role)),
    login,
    logout, // the backend has no logout endpoint, so this just discards the tokens
  }
}