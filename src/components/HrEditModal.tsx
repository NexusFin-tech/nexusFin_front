import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { ApiError, errorMessage, getMember, resetPassword, updateMember, type Member } from '../api'
import MemberFields from './MemberFields'
import { readMemberInfo } from '../memberForm'

type Props = {
  memberId: number
  onClose: () => void
  onExpired: () => void
  onSaved: (member: Member) => void
}

export default function HrEditModal({ memberId, onClose, onExpired, onSaved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [member, setMember] = useState<Member | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [copied, setCopied] = useState(false)

  function handleError(e: unknown) {
    if (e instanceof ApiError && e.status === 401) onExpired()
    else setError(errorMessage(e))
  }

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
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
    if (!window.confirm(`${member.name}(${member.loginId}) 님의 비밀번호를 초기화할까요?\n기존 비밀번호는 바로 사용할 수 없게 됩니다.`)) return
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
    <dialog ref={dialog} className="modal" aria-labelledby="hr-edit-title" onClose={onClose}>
      <div className="modal-head">
        <h2 id="hr-edit-title">인사정보 변경</h2>
        <button type="button" aria-label="닫기" onClick={onClose}>×</button>
      </div>
      {member === null ? (
        <p role={error ? 'alert' : undefined}>{error || '불러오는 중입니다.'}</p>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <label>
            아이디
            <input value={member.loginId} disabled />
          </label>
          <MemberFields member={member} />
          {temporaryPassword && (
            <div className="temp-password" role="status">
              <span>새 비밀번호</span>
              <code>{temporaryPassword}</code>
              <button type="button" onClick={handleCopy}>{copied ? '복사됨' : '복사'}</button>
              <p>이 창을 닫으면 다시 볼 수 없습니다. 직원에게 전달하고, 로그인한 뒤 내 정보에서 바꾸도록 안내해 주세요.</p>
            </div>
          )}
          {error && <div className="error" role="alert">{error}</div>}
          <div className="actions">
            <button type="button" className="danger" onClick={handleReset} disabled={submitting}>비밀번호 초기화</button>
            <button type="button" onClick={onClose}>{temporaryPassword ? '닫기' : '취소'}</button>
            <button type="submit" className="primary" disabled={submitting}>저장</button>
          </div>
        </form>
      )}
    </dialog>
  )
}
