import { useState } from 'react'
import type { Condition } from './listFilter'
import { usePagination } from './usePagination'

type Options<T, F> = {
  empty: F
  matches: (item: T, filter: F) => boolean
  conditionsOf: (filter: F) => Condition<F>[]
}

/** 목록의 검색어, 상세조건, 상태, 페이지를 함께 관리한다. */
export function useListFilter<T extends { status: string | null }, F extends Record<string, string> & { keyword: string }>(
  items: T[] | null,
  { empty, matches, conditionsOf }: Options<T, F>,
) {
  const [filter, setFilter] = useState(empty)
  // undefined 면 전체. null 은 상태가 없는 행이다
  const [status, setStatus] = useState<string | null | undefined>(undefined)
  const filtered = items?.filter((item) => matches(item, filter)) ?? []
  const found = status === undefined ? filtered : filtered.filter((item) => item.status === status)

  return {
    filter,
    change: (patch: Partial<F>) => setFilter((current) => ({ ...current, ...patch })),
    resetDetails: () => setFilter((current) => ({ ...empty, keyword: current.keyword })),
    conditions: conditionsOf(filter),
    status,
    setStatus,
    /** 상태를 뺀 나머지 조건에 맞는 행. 상태별 건수를 셀 때 쓴다. */
    filtered,
    found,
    searching: status !== undefined || Object.values(filter).some((value) => value.trim() !== ''),
    ...usePagination(found, JSON.stringify([filter, status ?? String(status)])),
  }
}
