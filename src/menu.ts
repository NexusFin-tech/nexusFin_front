import { createContext, useContext } from 'react'
import type { Menu } from './api'

// 메뉴 이름, 순서, 사용 여부는 DB(menu_info)에 있고 시스템설정 > 메뉴관리에서 바꾼다.
// 어떤 주소에 어떤 화면을 띄울지는 코드가 정한다. 화면을 만들면 여기와 App.tsx 의 screens 에 추가한다.
export const screenPaths = [
  '/receivables/list',
  '/receivables/customers',
  '/hr/list',
  '/hr/organizations',
  '/system/menus',
  '/system/permissions',
] as const
export type ScreenPath = (typeof screenPaths)[number]

/** 화면이 만들어진 주소인지. 나머지 메뉴는 준비 중으로 표시한다. */
export const isReady = (path: string) => screenPaths.some((screen) => screen === path)

export type MenuNode = Menu & { children: Menu[] }

/** 서버가 정렬해서 준 목록을 대메뉴와 소메뉴로 묶는다. */
export function toTree(menus: Menu[]): MenuNode[] {
  return menus
    .filter((menu) => menu.parentId === null)
    .map((menu) => ({ ...menu, children: menus.filter((child) => child.parentId === menu.menuId) }))
}

/** 내가 쓸 수 있는 메뉴. 숨긴 메뉴와 권한이 없는 메뉴는 빠져 있다. */
export const MenuContext = createContext<MenuNode[]>([])
export const useMenus = () => useContext(MenuContext)

/** 지금 보고 있는 화면이 이 대메뉴에 속하는지. */
export const isCurrent = (menu: MenuNode, pathname: string) =>
  menu.path === pathname || menu.children.some((child) => child.path === pathname)
