export const ROLES = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  KITCHEN: 'KITCHEN',
  SERVER: 'SERVER',
  DRIVER: 'DRIVER',
  CUSTOMER: 'CUSTOMER',
}

// First match wins, so a user with several roles lands on the most privileged screen.
const HOME_PRIORITY = [
  [ROLES.MANAGER, '/manager'],
  [ROLES.KITCHEN, '/kitchen'],
  [ROLES.SERVER, '/server'],
  [ROLES.DRIVER, '/driver'],
]

export function getHomeRoute(roles = []) {
  const match = HOME_PRIORITY.find(([role]) => roles.includes(role))
  return match ? match[1] : '/'
}