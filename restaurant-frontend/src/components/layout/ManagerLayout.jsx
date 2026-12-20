import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import NotificationBell from '@/components/layout/NotificationBell'
import { RESTAURANT } from '@/config/restaurant'
import { topics } from '@/constants/topics'
import { useAuth } from '@/hooks/useAuth'
import { useOrdersByStatus } from '@/hooks/useOrdersByStatus'
import { useTopic } from '@/realtime/useTopic'

// Add the 9b screens (menu, inventory, tables, staff, activity) to this list as they are built.
const NAV = [
  { to: '/manager', label: 'Dashboard', end: true },
  { to: '/manager/pending', label: 'Pending orders', badge: true },
  { to: '/manager/orders', label: 'Orders' },
  { to: '/manager/deliveries', label: 'Deliveries' },
  { to: '/manager/menu', label: 'Menu' },
  { to: '/manager/inventory', label: 'Inventory' },
  { to: '/manager/tables', label: 'Tables' },
  { to: '/manager/staff', label: 'Staff' },
  { to: '/manager/activity', label: 'Activity log' },
]

export default function ManagerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: pending = [] } = useOrdersByStatus('PENDING')

  // The backend pushes to this topic when a takeaway or delivery order needs approval.
  useTopic(topics.manager, () => {
    queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
    queryClient.invalidateQueries({ queryKey: ['deliveries'] })
  })

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="flex gap-1 overflow-x-auto bg-espresso p-3 text-cream md:sticky md:top-0 md:h-screen md:flex-col md:overflow-y-auto md:p-4">
        <span className="hidden px-3.5 pb-5 pt-2 font-display text-xl font-bold text-saffron md:block">{RESTAURANT.name}</span>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-xl px-3.5 font-medium ${
                isActive ? 'bg-saffron text-ink' : 'hover:bg-white/10'
              }`
            }
          >
            {item.label}
            {item.badge && pending.length > 0 && (
              <b className="rounded-full bg-paprika px-2.5 py-0.5 text-xs text-white">{pending.length}</b>
            )}
          </NavLink>
        ))}
      </aside>

      <div className="min-w-0">
        <div className="flex items-center justify-end gap-3 px-6 pt-4 md:px-8">
          <NotificationBell announce />
          <span className="hidden text-sm text-muted sm:inline">{user?.phone}</span>
          <button
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="min-h-11 text-sm font-bold underline"
          >
            Log out
          </button>
        </div>
        <Outlet />
      </div>
    </div>
  )
}