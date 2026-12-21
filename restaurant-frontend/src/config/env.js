export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
export const WS_PATH = import.meta.env.VITE_WS_PATH || '/ws'
export const PUBLIC_URL = (
  import.meta.env.VITE_PUBLIC_URL ||
  (typeof window !== 'undefined' ? window.location.origin : '')
).replace(/\/$/, '')
