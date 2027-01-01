import { useState, type ReactNode, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ApiError, errorMessage } from '../api'
import { FormError } from './FormParts'

type Props = {
  title: string
  submitLabel: string
  onClose: () => void
  onExpired: () => void
  /** 저장이 끝나면 부모가 창을 닫는다. 실패하면 예외를 던진다. */
  onSubmit: (form: FormData) => Promise<void>
  children: ReactNode
}

/** 작은 입력 창. 저장에 실패하면 창 안에 이유를 보여 주고 입력한 내용은 그대로 둔다. */
export default function FormModal({ title, submitLabel, onClose, onExpired, onSubmit, children }: Props) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await onSubmit(new FormData(event.currentTarget))
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onExpired()
        return
      }
      setError(errorMessage(e))
      setSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="gap-0 overflow-hidden p-0 sm:max-w-lg"
        aria-describedby={undefined}
        // 바깥을 잘못 눌러 입력 내용을 잃지 않게 한다
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl font-bold tracking-tight">{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="px-6 pt-1 pb-6">{children}</div>
          <DialogFooter className="mx-0 mb-0 flex-row flex-wrap items-center justify-end px-6">
            <div className="mr-auto">
              <FormError message={error} />
            </div>
            <Button type="button" variant="outline" onClick={onClose}>취소</Button>
            <Button type="submit" disabled={submitting}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
