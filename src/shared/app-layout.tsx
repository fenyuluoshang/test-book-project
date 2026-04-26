import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './auth-context'
import { HomeIcon, LibraryIcon, UserIcon } from './icons'

export function AppLayout() {
  const location = useLocation()
  const { user } = useAuth()
  const showBottomNav = location.pathname === '/'
  const isLibraryActive = location.hash === '#updates'

  return (
    <div className="min-h-screen">
      <Outlet />

      {showBottomNav ? (
        <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900 md:hidden">
          <div className="flex items-center justify-around py-2">
            <NavLink
              to="/"
              className={`flex flex-col items-center gap-1 px-4 py-2 ${
                !isLibraryActive
                  ? 'text-purple-600 dark:text-purple-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <HomeIcon className="h-5 w-5" />
              <span className="text-xs">首页</span>
            </NavLink>

            <NavLink
              to={{ pathname: '/', hash: '#updates' }}
              className={`flex flex-col items-center gap-1 px-4 py-2 ${
                isLibraryActive
                  ? 'text-purple-600 dark:text-purple-400'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <LibraryIcon className="h-5 w-5" />
              <span className="text-xs">书架</span>
            </NavLink>

            <NavLink
              to="/login"
              className="flex flex-col items-center gap-1 px-4 py-2 text-gray-500 dark:text-gray-400"
            >
              <UserIcon className="h-5 w-5" />
              <span className="text-xs">{user ? '账号' : '我的'}</span>
            </NavLink>
          </div>
        </nav>
      ) : null}
    </div>
  )
}
