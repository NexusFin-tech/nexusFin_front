import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatNumber } from '../format'
import { PAGE_SIZES, type usePagination } from '../usePagination'
import { Select } from './FormParts'

type Props = ReturnType<typeof usePagination>['pagination']

const VISIBLE = 5

/** 지금 페이지가 가운데 오도록 번호를 최대 다섯 개 고른다. */
function pageNumbers(page: number, pageCount: number) {
  const first = Math.max(1, Math.min(page - Math.floor(VISIBLE / 2), pageCount - VISIBLE + 1))
  return Array.from({ length: Math.min(VISIBLE, pageCount) }, (_, i) => first + i)
}

export default function Pagination({ page, pageCount, size, total, onPageChange, onSizeChange }: Props) {
  if (total === 0) return null
  const start = (page - 1) * size

  const moves = {
    before: [
      { label: '첫 페이지', to: 1, Icon: ChevronsLeftIcon },
      { label: '이전 페이지', to: page - 1, Icon: ChevronLeftIcon },
    ],
    after: [
      { label: '다음 페이지', to: page + 1, Icon: ChevronRightIcon },
      { label: '마지막 페이지', to: pageCount, Icon: ChevronsRightIcon },
    ],
  }
  const arrows = (items: typeof moves.before, disabled: boolean) =>
    items.map(({ label, to, Icon }) => (
      <Button key={label} type="button" variant="ghost" size="icon" aria-label={label} disabled={disabled} onClick={() => onPageChange(to)}>
        <Icon />
      </Button>
    ))

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground tabular-nums">
      <span>
        {formatNumber(start + 1)}–{formatNumber(Math.min(start + size, total))} / {formatNumber(total)}
      </span>
      <nav aria-label="페이지" className="flex items-center gap-0.5">
        {arrows(moves.before, page === 1)}
        {pageNumbers(page, pageCount).map((number) => (
          <Button key={number} type="button" variant={number === page ? 'secondary' : 'ghost'} aria-current={number === page ? 'page' : undefined}
            aria-label={`${number} 페이지`} className={number === page ? 'h-8 min-w-8 px-2 font-bold text-primary' : 'h-8 min-w-8 px-2'}
            onClick={() => onPageChange(number)}>
            {number}
          </Button>
        ))}
        {arrows(moves.after, page === pageCount)}
      </nav>
      <div className="w-28">
        <Select aria-label="한 페이지에 보기" value={size} onChange={(event) => onSizeChange(Number(event.target.value))}>
          {PAGE_SIZES.map((option) => <option key={option} value={option}>{option}개씩</option>)}
        </Select>
      </div>
    </div>
  )
}
