import { ChevronDownIcon } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { isCurrent, useMenus } from '../menu'
import Logo from './Logo'
import UserMenu, { type UserMenuProps } from './UserMenu'

/** 왼쪽 메뉴. 지금 보고 있는 업무는 펼쳐져 있고, 다른 업무는 눌러서 펼친다. */
export default function SideBar(props: UserMenuProps) {
  const { pathname } = useLocation()
  const menus = useMenus()

  return (
    <aside className="sticky top-0 hidden h-dvh w-52 shrink-0 flex-col border-r bg-card md:flex">
      <Link to="/" className="flex h-14 shrink-0 items-center gap-2 border-b px-4 text-xl font-bold tracking-tight">
        <Logo size={28} />
        NexusFin
      </Link>
      <nav aria-label="업무 메뉴" className="min-h-0 flex-1 overflow-y-auto p-2">
        {menus.map((menu) => {
          const active = isCurrent(menu, pathname)
          if (menu.children.length === 0) {
            return (
              <Link key={menu.menuId} to={menu.path}
                className={cn('block rounded-md px-3 py-2.5 text-[15px] hover:bg-muted', active && 'font-bold text-primary')}>
                {menu.title}
              </Link>
            )
          }
          return (
            <details key={menu.menuId} open={active} className="group">
              <summary
                className={cn(
                  'flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2.5 text-[15px] hover:bg-muted [&::-webkit-details-marker]:hidden',
                  active ? 'font-bold text-primary' : 'text-foreground',
                )}
              >
                {menu.title}
                <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <ul className="pb-2">
                {menu.children.map((child) => (
                  <li key={child.menuId}>
                    <NavLink
                      to={child.path}
                      className={({ isActive }) =>
                        cn(
                          'block rounded-md py-2 pr-3 pl-6 text-sm text-muted-foreground hover:bg-muted hover:text-foreground',
                          isActive && 'bg-secondary font-bold text-primary hover:bg-secondary hover:text-primary',
                        )
                      }
                    >
                      {child.title}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </details>
          )
        })}
      </nav>
      <div className="shrink-0 border-t p-2">
        <UserMenu {...props} side="top" className="w-full justify-start" />
      </div>
    </aside>
  )
}
