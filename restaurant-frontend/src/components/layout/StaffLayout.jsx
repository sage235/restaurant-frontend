import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import NotificationBell from '@/components/layout/NotificationBell'

          {actions}
          <NotificationBell />

// Shared frame for the staff screens. `live` shows the connection dot; leave it undefined to hide it.
export default function StaffLayout({ title, dark = false, live, actions, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className={`min-h-screen ${dark ? 'bg-espresso text-cream' : 'bg-cream text-ink'}`}>
      <header
        className={`flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b px-6 py-3 ${dark ? 'border-white/10' : 'border-line'}`}
      >
        <div className="flex items-center gap-4">
          <h1 className={`font-display text-2xl font-bold ${dark ? 'text-saffron' : 'text-paprika'}`}>{title}</h1>
          {live !== undefined && (
            <span className={`flex items-center gap-2 text-sm ${dark ? 'text-cream/70' : 'text-muted'}`} role="status">
              <span className={`h-2.5 w-2.5 rounded-full ${live ? 'bg-emerald-400' : 'bg-saffron'}`} />
              {live ? 'Live' : 'Reconnecting'}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {actions}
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
      </header>
      {children}
    </div>
  )
}