import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type Item = { id: number; label: string; note?: string; depth?: number }

type Props = {
  title: string
  items: Item[]
  selected: number[]
  empty: string
  disabled?: boolean
  onChange: (selected: number[]) => void
}

/** 검색해서 여러 개를 고르는 목록. */
export default function CheckList({ title, items, selected, empty, disabled, onChange }: Props) {
  const [keyword, setKeyword] = useState('')
  const word = keyword.trim().toLowerCase()
  const found = items.filter((item) => `${item.label} ${item.note ?? ''}`.toLowerCase().includes(word))

  function toggle(id: number) {
    onChange(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id])
  }

  return (
    <fieldset disabled={disabled} className="min-w-0 disabled:opacity-50">
      <legend className="mb-2 text-[13px] font-semibold">
        {title} <span className="font-normal text-muted-foreground">{selected.length}개 선택</span>
      </legend>
      <Input type="search" aria-label={`${title} 검색`} placeholder="검색" value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        // 창 안에서 엔터를 눌러도 저장되지 않게 한다
        onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()} />
      <ul className="mt-2 h-72 overflow-y-auto rounded-lg border py-1">
        {found.length === 0 && (
          <li className="px-3 py-2 text-sm text-muted-foreground">{word ? '검색 결과가 없습니다.' : empty}</li>
        )}
        {found.map((item) => (
          <li key={item.id}>
            <label className={cn('flex items-center gap-2.5 px-3 py-2 text-sm', !disabled && 'cursor-pointer hover:bg-accent')}
              style={{ paddingLeft: `${0.75 + (word ? 0 : (item.depth ?? 0)) * 1.25}rem` }}>
              <input type="checkbox" className="size-4 shrink-0 accent-primary" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} />
              {item.label}
              {item.note && <span className="ml-auto text-xs text-muted-foreground">{item.note}</span>}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
