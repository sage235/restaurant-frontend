import { authHttp } from '@/api/client'

// Replies 202 with no body. The backend rejects a second request for the same
// phone within 60 seconds (app.otp.resend-cooldown-seconds).
export const requestOtp = (phone) => authHttp.post('/auth/request-otp', { phone })

// Returns { accessToken, refreshToken, expiresInSeconds }.
export const verifyOtp = (phone, code) =>
  authHttp.post('/auth/verify-otp', { phone, code }).then((response) => response.data)