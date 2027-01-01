import { NavLink, useLocation } from 'react-router'
import { cn } from '@/lib/utils'
import { isCurrent, useMenus } from '../menu'

/** 지금 보고 있는 업무의 하위 메뉴 탭. 본문 폭을 줄이지 않도록 상단 메뉴 아래에 한 줄로 놓는다. */
export default function SubNav() {
  const { pathname } = useLocation()
  const menu = useMenus().find((menu) => isCurrent(menu, pathname))
  if (!menu?.children.length) return null

  return (
    <nav aria-label={`${menu.title} 하위 메뉴`} className="flex h-10 gap-6 overflow-x-auto border-t px-4 sm:px-6">
      {menu.children.map((child) => (
        <NavLink
          key={child.menuId}
          to={child.path}
          className={({ isActive }) =>
            cn(
              'flex shrink-0 items-center -outline-offset-2 border-y-2 border-transparent text-sm text-muted-foreground hover:text-foreground',
              isActive && 'border-b-primary font-bold text-foreground',
            )
          }
        >
          {child.title}
        </NavLink>
      ))}
    </nav>
  )
}
