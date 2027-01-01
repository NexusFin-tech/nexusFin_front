import type { ComponentProps, ReactNode } from 'react'
import { SlidersHorizontalIcon, XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { statusName, type Condition } from '../listFilter'
import { Row } from './FormParts'

type SearchBarProps = {
  label: string
  placeholder: string
  keyword: string
  onKeywordChange: (keyword: string) => void
  /** 지금 쓰는 상세조건 수. */
  count: number
  onReset: () => void
  /** 상세조건 창의 내용. 바꾸는 즉시 목록에 적용된다. */
  children: ReactNode
}

/** 제목 오른쪽에 놓는 검색창과 상세조건 버튼. */
export function SearchBar({ label, placeholder, keyword, onKeywordChange, count, onReset, children }: SearchBarProps) {
  return (
    <div className="flex min-w-0 flex-1 justify-end gap-2">
      <Input type="search" aria-label={label} placeholder={placeholder} className="sm:w-64"
        value={keyword} onChange={(event) => onKeywordChange(event.target.value)} />
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline">
            <SlidersHorizontalIcon />
            상세조건{count > 0 && <span className="font-bold text-primary">{count}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" aria-label="상세조건" className="w-112">
          {children}
          <div className="flex justify-end gap-2 p-3">
            <Button type="button" variant="outline" size="sm" disabled={count === 0} onClick={onReset}>초기화</Button>
            <PopoverClose asChild>
              <Button type="button" size="sm">닫기</Button>
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

type Status = string | null

type StatusTabsProps = {
  label: string
  /** 코드별 이름. 여기 있는 상태는 0건이어도 보여 주고, 그 밖의 코드는 데이터에 있을 때만 보여 준다. */
  names: Record<string, string>
  all: { status: Status }[]
  filtered: { status: Status }[]
  value: Status | undefined
  onChange: (status: Status | undefined) => void
}

/** 상태별로 나눠 보는 버튼. 건수는 다른 검색조건까지 적용한 결과다. */
export function StatusTabs({ label, names, all, filtered, value, onChange }: StatusTabsProps) {
  const codes = new Set<Status>([...Object.keys(names).sort(), ...all.map((item) => item.status)])
  return (
    <div role="group" aria-label={label} className="-ml-2.5 flex flex-wrap">
      {[undefined, ...codes].map((code) => (
        <button key={String(code)} type="button" aria-pressed={value === code} onClick={() => onChange(code)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-sm text-muted-foreground tabular-nums hover:bg-muted hover:text-foreground',
            value === code && 'bg-secondary font-bold text-primary hover:bg-secondary hover:text-primary',
          )}>
          {code === undefined ? '전체' : statusName(names, code)}{' '}
          {code === undefined ? filtered.length : filtered.filter((item) => item.status === code).length}
        </button>
      ))}
    </div>
  )
}

/** 적용한 상세조건. 창을 닫아도 무엇이 걸렸는지 보이고, 누르면 하나씩 빠진다. */
export function Conditions<F>({ items, onChange }: { items: Condition<F>[]; onChange: (patch: Partial<F>) => void }) {
  if (items.length === 0) return null
  return (
    <ul aria-label="적용한 조건" className="mb-2 flex flex-wrap gap-1.5">
      {items.map(({ text, clear }) => (
        <li key={text}>
          <button type="button" aria-label={`${text} 조건 빼기`} onClick={() => onChange(clear)}
            className="flex items-center gap-1 rounded-md border bg-card px-2 py-1 text-xs tabular-nums hover:bg-muted">
            {text}
            <XIcon className="size-3 text-muted-foreground" />
          </button>
        </li>
      ))}
    </ul>
  )
}

type RangeRowProps<F> = {
  label: string
  filter: F
  from: keyof F
  to: keyof F
  onChange: (patch: Partial<F>) => void
  /** 입력한 글자를 저장할 값으로 바꾼다. */
  parse?: (text: string) => string
  format?: (value: string) => string
  unit?: string
} & Pick<ComponentProps<'input'>, 'type' | 'inputMode'>

/** 시작과 끝을 정하는 조건. 한쪽만 입력해도 된다. */
export function RangeRow<F extends Record<string, string>>({
  label, filter, from, to, onChange, parse = (text) => text, format = (value) => value, unit, ...input
}: RangeRowProps<F>) {
  const box = (name: keyof F, edge: string) => (
    <Input {...input} aria-label={`${label} ${edge}`} autoComplete="off" max={input.type === 'date' ? '9999-12-31' : undefined}
      className={input.type === 'date' ? 'px-2' : 'text-right'}
      value={format(filter[name])} onChange={(event) => onChange({ [name]: parse(event.target.value) } as Partial<F>)} />
  )
  return (
    <Row label={label}>
      <div className="flex items-center gap-1.5">
        {box(from, '부터')}
        <span aria-hidden="true">~</span>
        {box(to, '까지')}
        {unit && <span className="shrink-0 text-muted-foreground">{unit}</span>}
      </div>
    </Row>
  )
}
