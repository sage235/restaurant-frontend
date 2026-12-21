import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import BottomCartBar from '@/components/layout/BottomCartBar'
import { RESTAURANT } from '@/config/restaurant'
import { getHomeRoute } from '@/constants/roles'
import { useAuth } from '@/hooks/useAuth'
import { selectCartCount, useCartStore } from '@/store/cart.store'

const NO_BAR = ['/cart', '/checkout']

export default function CustomerLayout() {
  const { pathname } = useLocation()
  const { isAuthenticated, user, logout } = useAuth()
  const tableNumber = useCartStore((s) => s.tableNumber)
  const count = useCartStore(selectCartCount)
  const showBar = count > 0 && !NO_BAR.includes(pathname)
  const staffHome = isAuthenticated ? getHomeRoute(user.roles) : '/'

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-5">
          <Link to="/" className="font-display text-xl font-bold text-paprika">
            {RESTAURANT.name}
          </Link>
          <nav className="flex items-center gap-4 text-sm font-bold">
            {tableNumber && (
              <span className="rounded-full bg-espresso px-3.5 py-2 text-cream">Table {tableNumber}</span>
            )}
            <NavLink to="/menu" className="hover:text-paprika">
              Menu
            </NavLink>
                        <NavLink to="/track" className="hover:text-paprika">
              Track order
            </NavLink>
            {!isAuthenticated ? (
              <Link to="/login" className="underline hover:text-paprika">
                Sign in
              </Link>
            ) : staffHome !== '/' ? (
              <Link to={staffHome} className="underline hover:text-paprika">
                Staff area
              </Link>
            ) : (
              <button onClick={logout} className="underline hover:text-paprika">
                Sign out
              </button>
            )}
          </nav>
        </div>
      </header>
      <div className={showBar ? 'pb-28' : ''}>
        <Outlet />
      </div>
      {showBar && <BottomCartBar />}
    </div>
  )

              ) : (
              <>
                <NavLink to="/account/orders" className="hover:text-paprika">
                  My orders
                </NavLink>
                <button onClick={logout} className="underline hover:text-paprika">
                  Sign out
                </button>
              </>
            )}
}