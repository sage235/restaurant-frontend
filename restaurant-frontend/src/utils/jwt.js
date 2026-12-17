// Reads the token payload for UI decisions only (which screen to show).
// Never treat this as security: the backend re-checks every request.
export function decodeJwt(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(payload)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    return JSON.parse(json)
  } catch {
    return null
  }
}

export function isTokenExpired(token, skewSeconds = 0) {
  const claims = decodeJwt(token)
  if (!claims?.exp) return true
  return claims.exp * 1000 <= Date.now() + skewSeconds * 1000
}