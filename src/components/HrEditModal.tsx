import { useEffect, useState, type SubmitEvent } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ApiError, errorMessage, getMember, resetPassword, updateMember, type Member } from '../api'
import ChangePasswordForm from './ChangePasswordForm'
import { FormError, FormSection, Row } from './FormParts'
import MemberFields from './MemberFields'
import { readMemberInfo } from '../memberForm'

type Props = {
  memberId: number
  /** 본인 정보면 비밀번호를 직접 바꿀 수 있다. 다른 직원은 초기화만 된다. */
  isMe: boolean
  onClose: () => void
  onExpired: () => void
  onSaved: (member: Member) => void
}

// 새 비밀번호는 한 번만 보여 주므로 스크롤에 가려지지 않게 한다
function scrollToView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: 'end' })
}

export default function HrEditModal({ memberId, isMe, onClose, onExpired, onSaved }: Props) {
  const [member, setMember] = useState<Member | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  function handleError(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onExpired()
    else setError(errorMessage(e))
  }

  useEffect(() => {
    getMember(memberId).then(setMember).catch(handleError)
    // 모달이 열릴 때 한 번만 조회한다
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (member === null) return
    const info = readMemberInfo(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      onSaved(await updateMember(member.memberId, info))
    } catch (e) {
      handleError(e)
      setSubmitting(false)
    }
  }

  async function handleReset() {
    if (member === null) return
    setError('')
    setCopied(false)
    setSubmitting(true)
    try {
      setTemporaryPassword((await resetPassword(member.memberId)).temporaryPassword)
    } catch (e) {
      handleError(e)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setCopied(true)
    } catch {
      setError('복사하지 못했습니다. 직접 선택해서 복사해 주세요.')
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
        aria-describedby={undefined}
        // 바깥을 잘못 눌러 입력 내용이나 새 비밀번호를 잃지 않게 한다
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader className="px-6 pt-6 pb-4">
          <DialogTitle className="text-xl font-bold tracking-tight">인사정보 변경</DialogTitle>
        </DialogHeader>
        {member === null ? (
          <p role={error ? 'alert' : undefined} className="px-6 py-16 text-center text-muted-foreground">
            {error || '불러오는 중입니다.'}
          </p>
        ) : (
          <form className="flex min-h-0 flex-col" onSubmit={handleSubmit}>
            <div className="grid gap-7 overflow-y-auto px-6 pt-1 pb-6">
              <MemberFields member={member} />
              <FormSection title="계정">
                <Row label="아이디" wide>
                  <span className="py-1.5">{member.loginId}</span>
                </Row>
                <Row label="비밀번호" wide>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isMe && (
                      <Button type="button" variant="outline" onClick={() => setChangingPassword(true)} disabled={submitting}>변경</Button>
                    )}
                    <Button type="button" variant="outline" className="text-destructive hover:text-destructive"
                      onClick={() => setConfirming(true)} disabled={submitting}>
                      초기화
                    </Button>
                    {!temporaryPassword && (
                      <span className="text-xs break-keep text-muted-foreground sm:ml-1.5">초기화하면 임시 비밀번호가 발급됩니다.</span>
                    )}
                  </div>
                  {temporaryPassword && (
                    <div ref={scrollToView} role="status" className="grid gap-2 py-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-semibold">새 비밀번호</span>
                        <code className="font-mono text-xl font-bold tracking-wide text-primary select-all">{temporaryPassword}</code>
                        <Button type="button" variant="outline" size="sm" onClick={handleCopy}>{copied ? '복사됨' : '복사'}</Button>
                      </div>
                      <p className="text-[13px] break-keep text-muted-foreground">
                        이 창을 닫으면 다시 볼 수 없습니다. 직원에게 전달하고, 로그인한 뒤 내 정보에서 바꾸도록 안내해 주세요.
                      </p>
                    </div>
                  )}
                </Row>
              </FormSection>
            </div>
            <DialogFooter className="mx-0 mb-0 flex-row flex-wrap items-center justify-end px-6">
              <div className="mr-auto">
                <FormError message={error} />
              </div>
              <Button type="button" variant="outline" onClick={onClose}>{temporaryPassword ? '닫기' : '취소'}</Button>
              <Button type="submit" disabled={submitting}>저장</Button>
            </DialogFooter>
          </form>
        )}
        {/* 폼 안에 폼을 둘 수 없어 바깥에 따로 띄운다 */}
        <Dialog open={changingPassword} onOpenChange={setChangingPassword}>
          <DialogContent className="p-6 sm:max-w-md" aria-describedby={undefined} onInteractOutside={(event) => event.preventDefault()}>
            <DialogTitle className="sr-only">비밀번호 변경</DialogTitle>
            <ChangePasswordForm
              onDone={() => {
                setChangingPassword(false)
                setTemporaryPassword('')
                toast.success('비밀번호가 변경되었습니다.')
              }}
              onCancel={() => setChangingPassword(false)}
              onExpired={onExpired}
            />
          </DialogContent>
        </Dialog>
        <AlertDialog open={confirming} onOpenChange={setConfirming}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>비밀번호를 초기화할까요?</AlertDialogTitle>
              <AlertDialogDescription>
                {member?.name}({member?.loginId}) 님의 기존 비밀번호는 바로 사용할 수 없게 됩니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleReset}>초기화</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  )
}
