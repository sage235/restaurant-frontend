import { createBrowserRouter } from 'react-router-dom'
import RoleRoute from '@/app/guards/RoleRoute'
import { ROLES } from '@/constants/roles'
import HomePage from '@/modules/customer/pages/HomePage'
import PhoneLoginPage from '@/modules/auth/pages/PhoneLoginPage'
import VerifyOtpPage from '@/modules/auth/pages/VerifyOtpPage'
import ComingSoonPage from '@/components/shared/ComingSoonPage'
import NotFoundPage from '@/components/shared/NotFoundPage'

// Kitchen and server screens are role-exclusive on purpose: the backend only lets
// KITCHEN start/finish an order and only SERVER serve one, so a manager couldn't act there.
export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/login', element: <PhoneLoginPage /> },
  { path: '/verify', element: <VerifyOtpPage /> },

  {
    element: <RoleRoute roles={[ROLES.MANAGER]} />,
    children: [{ path: '/manager', element: <ComingSoonPage title="Manager dashboard" /> }],
  },
  {
    element: <RoleRoute roles={[ROLES.KITCHEN]} />,
    children: [{ path: '/kitchen', element: <ComingSoonPage title="Kitchen board" /> }],
  },
  {
    element: <RoleRoute roles={[ROLES.SERVER]} />,
    children: [{ path: '/server', element: <ComingSoonPage title="Server screen" /> }],
  },
  {
    element: <RoleRoute roles={[ROLES.DRIVER]} />,
    children: [{ path: '/driver', element: <ComingSoonPage title="Driver screen" /> }],
  },

  { path: '*', element: <NotFoundPage /> },
])