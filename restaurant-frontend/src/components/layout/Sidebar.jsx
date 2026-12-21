import { NavLink } from 'react-router-dom'
import { RESTAURANT } from '@/config/restaurant'

// items: [{ to, label, end?, badge? }]. The badge shows pendingCount.
export default function Sidebar({ items, pendingCount = 0 }) {
  return (
    <aside className="flex gap-1 overflow-x-auto bg-espresso p-3 text-cream md:sticky md:top-0 md:h-screen md:flex-col md:overflow-y-auto md:p-4">
      <span className="hidden px-3.5 pb-5 pt-2 font-display text-xl font-bold text-saffron md:block">{RESTAURANT.name}</span>
      {items.map((item) => (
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
          {item.badge && pendingCount > 0 && (
            <b className="rounded-full bg-paprika px-2.5 py-0.5 text-xs text-white">{pendingCount}</b>
          )}
        </NavLink>
      ))}
    </aside>
  )
}