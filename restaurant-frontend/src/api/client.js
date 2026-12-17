import axios from 'axios'
import { API_BASE_URL } from '@/config/env'
import { useAuthStore } from '@/store/auth.store'
import { isTokenExpired } from '@/utils/jwt'

const headers = { 'Content-Type': 'application/json' }

// Used for the public auth endpoints. It has no interceptors, so a failed
// refresh can never trigger another refresh.
export const authHttp = axios.create({ baseURL: API_BASE_URL, headers })

// Used for everything else.
const client = axios.create({ baseURL: API_BASE_URL, headers })

// Several requests can find the token expired at the same moment; they all share one refresh call.
let refreshPromise = null

function refreshSession() {
  if (!refreshPromise) {
    const { refreshToken, setSession, clearSession } = useAuthStore.getState()
    if (!refreshToken) return Promise.reject(new Error('No refresh token'))

    refreshPromise = authHttp
      .post('/auth/refresh', { refreshToken })
      .then(({ data }) => {
        setSession(data)
        return data.accessToken
      })
      .catch((error) => {
        clearSession()
        throw error
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// Refresh before sending if the token is expired or about to be.
client.interceptors.request.use(async (config) => {
  const { accessToken, refreshToken } = useAuthStore.getState()
  if (!accessToken) return config

  let token = accessToken
  if (isTokenExpired(accessToken, 30) && refreshToken) {
    try {
      token = await refreshSession()
    } catch {
      return config // session was cleared; carry on as a guest and let the route guards react
    }
  }
  config.headers.Authorization = `Bearer ${token}`
  return config
})

// Safety net for clock differences between this browser and the server.
// It also treats 403 as "maybe expired": Spring Security usually answers 403,
// not 401, when the token is missing or expired and no entry point is configured.
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error
    if (!response || !config || config._retried) throw error

    const sentToken = config.headers?.Authorization?.replace('Bearer ', '')
    const looksExpired = response.status === 401 || (response.status === 403 && sentToken && isTokenExpired(sentToken))
    if (!looksExpired || !sentToken) throw error

    config._retried = true
    try {
      const token = await refreshSession()
      config.headers.Authorization = `Bearer ${token}`
      return client(config)
    } catch {
      throw error
    }
  },
)

export default client