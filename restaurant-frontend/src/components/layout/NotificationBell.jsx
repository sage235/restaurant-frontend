import { useEffect, useRef, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { topics } from '@/constants/topics'
import { useAuth } from '@/hooks/useAuth'
import { NOTIFICATIONS_KEY, useMarkRead, useNotifications } from '@/hooks/useNotifications'
import { useTopic } from '@/realtime/useTopic'
import { toast } from '@/store/toast.store'
import { timeAgo } from '@/utils/format'

function topicFor(roles = []) {
  if (roles.includes('MANAGER')) return topics.manager
  if (roles.includes('KITCHEN')) return topics.kitchen
  if (roles.includes('SERVER')) return topics.server
  if (roles.includes('DRIVER')) return topics.myNotifications
  return null
}

// announce: also show each new message as a toast (the manager screens have no other live alert).
export default function NotificationBell({ announce = false }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const markRead = useMarkRead()
  const { data: all = [] } = useNotifications()
  const [open, setOpen] = useState(false)
  const box = useRef(null)

  const items = all.slice(0, 15)
  const unread = all.filter((n) => !n.read)

  useTopic(topicFor(user?.roles), (message) => {
    if (announce && typeof message === 'string') toast.success(message)
    queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY })
  })

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !box.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Notifications, ${unread.length} unread`}
        className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-ink/10"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
          <path d="M10.3 21a2 2 0 0 0 3.4 0" />
        </svg>
        {unread.length > 0 && (
          <span className="absolute right-0.5 top-0.5 flex min-w-5 items-center justify-center rounded-full bg-paprika px-1 text-xs font-bold text-white">
            {unread.length > 9 ? '9+' : unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-card p-2 text-ink shadow-xl">
          <div className="flex items-center justify-between px-3 py-2">
            <b>Notifications</b>
            {unread.length > 0 && (
              <button onClick={() => markRead(unread.map((n) => n.id))} className="min-h-11 text-sm font-bold text-paprika underline">
                Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-muted">Nothing yet</p>
          ) : (
            <ul className="flex max-h-96 flex-col overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    onClick={() => !n.read && markRead([n.id])}
                    className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left hover:bg-cream"
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-paprika'}`} />
                    <span className="flex-1">
                      <span className={`block text-sm ${n.read ? 'text-muted' : 'font-bold'}`}>{n.message}</span>
                      <span className="block text-xs text-muted">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}