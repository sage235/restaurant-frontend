import { useNavigate } from 'react-router-dom'
import NotificationBell from '@/components/layout/NotificationBell'
import { useAuth } from '@/hooks/useAuth'

// The right-hand cluster of every staff screen: page actions, the bell, who is signed in, and log out.
export default function TopBar({ actions, announce = false, dark = false, className = '' }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      {actions}
      <NotificationBell announce={announce} />
      <span className={`hidden text-sm sm:inline ${dark ? 'text-cream/60' : 'text-muted'}`}>{user?.phone}</span>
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
  )
}