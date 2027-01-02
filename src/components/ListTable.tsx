import type { ReactNode } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

type Column = { title: string; className?: string }

type Props = {
  columns: Column[]
  /** 한 화면에 많이 보여야 할 때 줄 간격을 줄인다. */
  dense?: boolean
  /** 행이 없을 때 대신 보여 줄 문구. 행이 있으면 null. */
  empty: string | null
  children: ReactNode
}

/** 목록 화면이 함께 쓰는 표. */
export default function ListTable({ columns, dense, empty, children }: Props) {
  return (
    <Table className={cn(
      'border-t-2 border-b border-foreground border-b-border tabular-nums [&_td]:h-11 [&_td]:px-3 [&_th]:px-3 [&_th]:text-[13px] [&_th]:font-semibold',
      dense && 'border-t text-[13px] [&_td]:h-8 [&_td]:px-2 [&_td]:py-1 [&_th]:h-8 [&_th]:px-2 [&_th]:text-xs',
    )}>
      <TableHeader className="bg-muted">
        <TableRow className="hover:bg-transparent">
          {columns.map(({ title, className }) => (
            <TableHead key={title} className={className}>{title}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {empty && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columns.length} className="text-center text-muted-foreground">{empty}</TableCell>
          </TableRow>
        )}
        {children}
      </TableBody>
    </Table>
  )
}
