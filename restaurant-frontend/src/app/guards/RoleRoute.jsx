import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { getHomeRoute } from '@/constants/roles'

// Use as a layout route: <Route element={<RoleRoute roles={['MANAGER']} />}> ... </Route>
export default function RoleRoute({ roles, children }) {
  const { isAuthenticated, user, hasRole } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (!hasRole(...roles)) {
    return <Navigate to={getHomeRoute(user.roles)} replace />
  }
  return children ?? <Outlet />
}