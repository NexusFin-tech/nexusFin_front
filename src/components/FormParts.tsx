import type { ComponentProps, ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type SectionProps = { title?: string; className?: string; children: ReactNode }

/** 왼쪽에 항목명, 오른쪽에 값이 오는 표 모양의 묶음. 넓은 화면에서는 두 항목씩 놓는다. */
export function FormSection({ title, className, children }: SectionProps) {
  return (
    <section>
      {title && <h3 className="mb-2.5 text-[15px] font-bold">{title}</h3>}
      <div className={cn('grid border-t-2 border-foreground sm:grid-cols-2', className)}>{children}</div>
    </section>
  )
}

type RowProps = { label: ReactNode; wide?: boolean; children: ReactNode }

/** 표의 한 항목. wide 면 한 줄을 모두 쓴다. */
export function Row({ label, wide, children }: RowProps) {
  return (
    <div className={cn('grid grid-cols-[6.5rem_minmax(0,1fr)] border-b', wide && 'sm:col-span-full')}>
      <div className="flex items-center bg-muted px-3 py-2.5 text-[13px] font-semibold">{label}</div>
      <div className="grid grid-cols-1 content-center gap-1.5 px-3 py-2 text-sm">{children}</div>
    </div>
  )
}

type FieldProps = { label: string; htmlFor: string; required?: boolean; wide?: boolean; children: ReactNode }

export function Field({ label, htmlFor, required, wide, children }: FieldProps) {
  return (
    <Row
      wide={wide}
      label={
        <Label htmlFor={htmlFor} className="block text-[13px] leading-snug font-semibold break-keep">
          {label}
          {required && <span className="ml-0.5 text-destructive" aria-hidden="true">*</span>}
        </Label>
      }
    >
      {children}
    </Row>
  )
}

export function Select(props: ComponentProps<'select'>) {
  return (
    <select
      className="h-9 w-full rounded-lg border border-input bg-card px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
      {...props}
    />
  )
}

export function Hint({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="text-xs text-muted-foreground">{children}</p>
}

export function FormError({ message }: { message: string }) {
  if (!message) return null
  return <p role="alert" className="text-sm font-medium text-destructive">{message}</p>
}
