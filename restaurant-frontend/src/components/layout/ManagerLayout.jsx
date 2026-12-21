import { Outlet } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import Sidebar from '@/components/layout/Sidebar'
import TopBar from '@/components/layout/TopBar'
import { topics } from '@/constants/topics'
import { useOrdersByStatus } from '@/hooks/useOrdersByStatus'
import { useTopic } from '@/realtime/useTopic'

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
  const queryClient = useQueryClient()
  const { data: pending = [] } = useOrdersByStatus('PENDING')

  // The backend pushes to this topic when a takeaway or delivery order needs approval.
  useTopic(topics.manager, () => {
    queryClient.invalidateQueries({ queryKey: ['orders', 'status'] })
    queryClient.invalidateQueries({ queryKey: ['deliveries'] })
  })

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <Sidebar items={NAV} pendingCount={pending.length} />
      <div className="min-w-0">
        <TopBar announce className="justify-end px-6 pt-4 md:px-8" />
        <Outlet />
      </div>
    </div>
  )
}