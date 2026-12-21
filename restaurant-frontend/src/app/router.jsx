import { createBrowserRouter } from 'react-router-dom'
import RoleRoute from '@/app/guards/RoleRoute'
import CustomerLayout from '@/components/layout/CustomerLayout'
import ManagerLayout from '@/components/layout/ManagerLayout'
import NotFoundPage from '@/components/shared/NotFoundPage'
import { ROLES } from '@/constants/roles'
import PhoneLoginPage from '@/modules/auth/pages/PhoneLoginPage'
import VerifyOtpPage from '@/modules/auth/pages/VerifyOtpPage'
import CartPage from '@/modules/customer/pages/CartPage'
import CheckoutPage from '@/modules/customer/pages/CheckoutPage'
import GuestLookupPage from '@/modules/customer/pages/GuestLookupPage'
import HomePage from '@/modules/customer/pages/HomePage'
import MenuItemPage from '@/modules/customer/pages/MenuItemPage'
import MenuPage from '@/modules/customer/pages/MenuPage'
import OrderHistoryPage from '@/modules/customer/pages/OrderHistoryPage'
import OrderTrackingPage from '@/modules/customer/pages/OrderTrackingPage'
import PaymentPage from '@/modules/customer/pages/PaymentPage'
import QrLandingPage from '@/modules/customer/pages/QrLandingPage'
import ReviewPage from '@/modules/customer/pages/ReviewPage'
import DriverPage from '@/modules/driver/pages/DriverPage'
import KitchenBoardPage from '@/modules/kitchen/pages/KitchenBoardPage'
import ActivityLogPage from '@/modules/manager/pages/ActivityLogPage'
import DashboardPage from '@/modules/manager/pages/DashboardPage'
import DeliveriesPage from '@/modules/manager/pages/DeliveriesPage'
import InventoryPage from '@/modules/manager/pages/InventoryPage'
import MenuManagementPage from '@/modules/manager/pages/MenuManagementPage'
import OrdersPage from '@/modules/manager/pages/OrdersPage'
import PendingOrdersPage from '@/modules/manager/pages/PendingOrdersPage'
import QrPrintPage from '@/modules/manager/pages/QrPrintPage'
import StaffPage from '@/modules/manager/pages/StaffPage'
import TablesPage from '@/modules/manager/pages/TablesPage'
import ServerPage from '@/modules/server/pages/ServerPage'

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:id', element: <MenuItemPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/track', element: <GuestLookupPage /> },
      { path: '/orders/:id', element: <OrderTrackingPage /> },
      { path: '/orders/:id/pay', element: <PaymentPage /> },
      {
        element: <RoleRoute roles={[ROLES.CUSTOMER]} />,
        children: [
          { path: '/account/orders', element: <OrderHistoryPage /> },
          { path: '/orders/:id/review', element: <ReviewPage /> },
        ],
      },
    ],
  },

  { path: '/t/:token', element: <QrLandingPage /> },
  { path: '/login', element: <PhoneLoginPage /> },
  { path: '/verify', element: <VerifyOtpPage /> },

  {
    element: <RoleRoute roles={[ROLES.MANAGER]} />,
    children: [
      { path: '/manager/tables/print', element: <QrPrintPage /> },
      {
        element: <ManagerLayout />,
        children: [
          { path: '/manager', element: <DashboardPage /> },
          { path: '/manager/pending', element: <PendingOrdersPage /> },
          { path: '/manager/orders', element: <OrdersPage /> },
          { path: '/manager/deliveries', element: <DeliveriesPage /> },
          { path: '/manager/menu', element: <MenuManagementPage /> },
          { path: '/manager/inventory', element: <InventoryPage /> },
          { path: '/manager/tables', element: <TablesPage /> },
          { path: '/manager/staff', element: <StaffPage /> },
          { path: '/manager/activity', element: <ActivityLogPage /> },
        ],
      },
    ],
  },
  {
    element: <RoleRoute roles={[ROLES.KITCHEN]} />,
    children: [{ path: '/kitchen', element: <KitchenBoardPage /> }],
  },
  {
    element: <RoleRoute roles={[ROLES.SERVER]} />,
    children: [{ path: '/server', element: <ServerPage /> }],
  },
  {
    element: <RoleRoute roles={[ROLES.DRIVER]} />,
    children: [{ path: '/driver', element: <DriverPage /> }],
  },

  { path: '*', element: <NotFoundPage /> },
])
