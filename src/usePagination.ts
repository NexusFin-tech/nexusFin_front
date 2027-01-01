import { useState } from 'react'

export const PAGE_SIZES = [10, 20, 50, 100]
const KEY = 'pageSize'

function savedSize() {
  const size = Number(localStorage.getItem(KEY))
  return PAGE_SIZES.includes(size) ? size : 20
}

/** 목록을 페이지로 나눈다. condition(검색조건)이 바뀌면 1페이지로 돌아간다. */
export function usePagination<T>(items: T[], condition: string) {
  const [size, setSize] = useState(savedSize)
  const [current, setCurrent] = useState({ condition, page: 1 })
  const pageCount = Math.max(1, Math.ceil(items.length / size))
  // 목록이 줄어 지금 페이지가 없어졌으면 마지막 페이지를 보여 준다
  const page = current.condition === condition ? Math.min(current.page, pageCount) : 1
  const start = (page - 1) * size

  return {
    pageItems: items.slice(start, start + size),
    pagination: {
      page,
      pageCount,
      size,
      total: items.length,
      onPageChange: (next: number) => {
        setCurrent({ condition, page: next })
        window.scrollTo(0, 0)
      },
      // 한 화면에 몇 건씩 볼지는 사람마다 달라 이 브라우저에 저장한다. 보고 있던 첫 행이 있는 페이지로 간다
      onSizeChange: (next: number) => {
        localStorage.setItem(KEY, String(next))
        setSize(next)
        setCurrent({ condition, page: Math.floor(start / next) + 1 })
      },
    },
  }
}
