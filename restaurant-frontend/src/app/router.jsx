import { createBrowserRouter } from 'react-router-dom'
import RoleRoute from '@/app/guards/RoleRoute'
import CustomerLayout from '@/components/layout/CustomerLayout'
import { ROLES } from '@/constants/roles'
import HomePage from '@/modules/customer/pages/HomePage'
import MenuPage from '@/modules/customer/pages/MenuPage'
import MenuItemPage from '@/modules/customer/pages/MenuItemPage'
import CartPage from '@/modules/customer/pages/CartPage'
import QrLandingPage from '@/modules/customer/pages/QrLandingPage'
import PhoneLoginPage from '@/modules/auth/pages/PhoneLoginPage'
import VerifyOtpPage from '@/modules/auth/pages/VerifyOtpPage'
import ComingSoonPage from '@/components/shared/ComingSoonPage'
import NotFoundPage from '@/components/shared/NotFoundPage'
import CheckoutPage from '@/modules/customer/pages/CheckoutPage'
import OrderPlacedPage from '@/modules/customer/pages/OrderPlacedPage'
import OrderTrackingPage from '@/modules/customer/pages/OrderTrackingPage'
import GuestLookupPage from '@/modules/customer/pages/GuestLookupPage'
import PaymentPage from '@/modules/customer/pages/PaymentPage'
import KitchenBoardPage from '@/modules/kitchen/pages/KitchenBoardPage'
import ServerPage from '@/modules/server/pages/ServerPage'
import DriverPage from '@/modules/driver/pages/DriverPage'
import ManagerLayout from '@/components/layout/ManagerLayout'
import DashboardPage from '@/modules/manager/pages/DashboardPage'
import PendingOrdersPage from '@/modules/manager/pages/PendingOrdersPage'
import OrdersPage from '@/modules/manager/pages/OrdersPage'
import DeliveriesPage from '@/modules/manager/pages/DeliveriesPage'
import MenuManagementPage from '@/modules/manager/pages/MenuManagementPage'
import InventoryPage from '@/modules/manager/pages/InventoryPage'
import TablesPage from '@/modules/manager/pages/TablesPage'
import QrPrintPage from '@/modules/manager/pages/QrPrintPage'
import StaffPage from '@/modules/manager/pages/StaffPage'
import ActivityLogPage from '@/modules/manager/pages/ActivityLogPage'
import OrderHistoryPage from '@/modules/customer/pages/OrderHistoryPage'
import ReviewPage from '@/modules/customer/pages/ReviewPage'

export const router = createBrowserRouter([
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:id', element: <MenuItemPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <ComingSoonPage title="Checkout" /> }, // step 
      { path: '/kitchen', element: <KitchenBoardPage /> }
      { path: '/server', element: <ServerPage /> }
      { path: '/driver', element: <DriverPage /> }
    ],
  },

  { path: '/t/:token', element: <QrLandingPage /> },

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

    { path: '/checkout', element: <CheckoutPage /> },
      { path: '/orders/:id', element: <OrderPlacedPage /> },

      { path: '/orders/:id', element: <OrderTrackingPage /> },
      { path: '/track', element: <GuestLookupPage /> },

 { path: '/orders/:id/pay', element: <PaymentPage /> },

  {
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
        element: <RoleRoute roles={[ROLES.CUSTOMER]} />,
        children: [
          { path: '/account/orders', element: <OrderHistoryPage /> },
          { path: '/orders/:id/review', element: <ReviewPage /> },
        ],
      },
])