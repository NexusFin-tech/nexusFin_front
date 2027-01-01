import type { ReactNode } from 'react'

type Props = { title: string; children?: ReactNode }

/** 화면 제목. children 은 오른쪽 끝에 놓인다. */
export default function PageHeader({ title, children }: Props) {
  return (
    <div className="mb-4 flex min-h-9 items-center justify-between gap-4">
      <h1 className="text-[22px] font-bold tracking-tight">{title}</h1>
      {children}
    </div>
  )
}
