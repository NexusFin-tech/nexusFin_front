import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ApiError, createMember, errorMessage, type Member } from '../api'
import { readMemberInfo } from '../memberForm'
import { Field, FormError, FormSection, Hint } from './FormParts'
import MemberFields from './MemberFields'
import NewPasswordFields from './NewPasswordFields'

type Props = { onClose: () => void; onExpired: () => void; onCreated: (member: Member) => void }

export default function HrNewModal({ onClose, onExpired, onCreated }: Props) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    setError('')
    if (password !== form.get('passwordConfirm')) {
      setError('비밀번호가 서로 다릅니다.')
      return
    }
    setSubmitting(true)
    try {
      onCreated(await createMember({ loginId: String(form.get('loginId')), password, ...readMemberInfo(form) }))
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
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        aria-describedby={undefined}
        // 바깥을 잘못 눌러 입력 내용을 잃지 않게 한다
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl font-bold tracking-tight">직원 등록</DialogTitle>
        </DialogHeader>
        <form className="flex min-h-0 flex-col" onSubmit={handleSubmit}>
          <div className="grid gap-7 overflow-y-auto px-6 pt-1 pb-6">
            <FormSection title="계정">
              <Field label="아이디" htmlFor="loginId" required wide>
                <Input id="loginId" name="loginId" className="sm:max-w-60" autoComplete="off" required pattern="[a-z][a-z0-9_]{3,19}"
                  aria-describedby="loginId-hint" title="영문 소문자로 시작하는 4~20자의 영문 소문자, 숫자, 밑줄(_)" />
                <Hint id="loginId-hint">영문 소문자로 시작하는 4~20자 (소문자, 숫자, 밑줄). 등록한 뒤에는 바꿀 수 없습니다.</Hint>
              </Field>
              <NewPasswordFields label="비밀번호" />
            </FormSection>
            <MemberFields />
          </div>
          <DialogFooter className="mx-0 mb-0 flex-row flex-wrap items-center justify-end px-6">
            <div className="mr-auto">
              <FormError message={error} />
            </div>
            <Button type="button" variant="outline" onClick={onClose}>취소</Button>
            <Button type="submit" disabled={submitting}>등록</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
