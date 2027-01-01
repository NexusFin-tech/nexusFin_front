import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { isCurrent, useMenus } from '../menu'
import { useMenuLayout } from '../menuLayout'
import Logo from './Logo'
import SideBar from './SideBar'
import SubNav from './SubNav'
import UserMenu, { type UserMenuProps } from './UserMenu'

type Props = Omit<UserMenuProps, 'layout' | 'onLayoutChange'>

export default function Layout(props: Props) {
  const [layout, setLayout] = useMenuLayout()
  const menus = useMenus()
  const { pathname } = useLocation()
  const userMenu = { ...props, layout, onLayoutChange: setLayout }
  const side = layout === 'side'

  return (
    <div className="flex">
      {side && <SideBar {...userMenu} />}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col">
        <header className={cn('sticky top-0 z-40 border-b bg-card', side && 'md:hidden')}>
          <div className="flex min-h-14 items-center gap-6 px-4 sm:px-6">
            <Link to="/" className="flex shrink-0 items-center gap-2 text-xl font-bold tracking-tight">
              <Logo size={28} />
              NexusFin
            </Link>
            <nav className="ml-4 flex flex-1 gap-x-1 self-stretch lg:flex-wrap">
              {menus.map((menu) => (
                <div key={menu.menuId} className="group relative flex items-center py-2.5">
                  <Link
                    to={menu.path}
                    className={
                      cn(
                        'rounded-lg px-3 py-2 text-[15px] whitespace-nowrap text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground',
                        isCurrent(menu, pathname) && 'bg-secondary font-semibold text-primary group-hover:bg-secondary group-hover:text-primary',
                      )
                    }
                  >
                    {menu.title}
                  </Link>
                  {/* 마우스를 올리거나 키보드로 들어오면 펼친다 */}
                  {menu.children.length > 0 && <div className="invisible absolute top-full left-0 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-has-focus-visible:visible group-has-focus-visible:opacity-100">
                    <div className="min-w-40 rounded-md border border-foreground/15 bg-popover py-1.5 shadow-md shadow-foreground/10">
                      {menu.children.map((child) => (
                        <NavLink
                          key={child.menuId}
                          to={child.path}
                          className={({ isActive }) =>
                            cn(
                              'block px-3.5 py-2 text-sm text-foreground hover:bg-muted focus-visible:bg-muted',
                              isActive && 'font-bold text-primary',
                            )
                          }
                        >
                          {child.title}
                        </NavLink>
                      ))}
                    </div>
                  </div>}
                </div>
              ))}
            </nav>
            <UserMenu {...userMenu} side="bottom" className="shrink-0" />
          </div>
          <SubNav />
        </header>
        <main className="flex flex-1 flex-col px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
