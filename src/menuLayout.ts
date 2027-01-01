import { useState } from 'react'

/** 메뉴 위치. 사람마다 다르게 쓰는 화면 설정이라 서버가 아니라 이 브라우저에 저장한다. */
export type MenuLayout = 'top' | 'side'

const KEY = 'menuLayout'

export function useMenuLayout() {
  const [layout, setLayout] = useState<MenuLayout>(() => (localStorage.getItem(KEY) === 'side' ? 'side' : 'top'))

  function change(next: MenuLayout) {
    localStorage.setItem(KEY, next)
    setLayout(next)
  }

  return [layout, change] as const
}
