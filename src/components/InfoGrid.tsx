import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** 항목명, 값, 한 줄을 모두 쓸지. 값이 없으면 - 로 보여 준다. */
export type InfoItem = [label: string, value: ReactNode, wide?: boolean]

/** 읽기 전용 정보를 촘촘하게 보여 주는 표. */
export default function InfoGrid({ items, className }: { items: InfoItem[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-1 border-t text-[13px] tabular-nums sm:grid-cols-2', className)}>
      {items.map(([label, value, wide]) => (
        <div key={label} className={cn('grid min-h-8 grid-cols-[7.5rem_minmax(0,1fr)] border-b', wide && 'col-span-full')}>
          <dt className="flex items-center bg-muted px-2.5 py-1 font-semibold break-keep">{label}</dt>
          <dd className="flex items-center px-2.5 py-1 wrap-anywhere">
            {value === null || value === undefined || value === '' ? <span className="text-muted-foreground">-</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
