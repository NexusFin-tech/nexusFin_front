import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, createMember, errorMessage } from '../api'
import MemberFields from '../components/MemberFields'
import NewPasswordFields from '../components/NewPasswordFields'
import { readMemberInfo } from '../memberForm'

type Props = { onExpired: () => void }

export default function HrNewPage({ onExpired }: Props) {
  const navigate = useNavigate()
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
      await createMember({ loginId: String(form.get('loginId')), password, ...readMemberInfo(form) })
      navigate('/hr/list')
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
    <>
      <h1>직원 등록</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          아이디 *
          <input name="loginId" autoComplete="off" autoFocus required pattern="[a-z][a-z0-9_]{3,19}"
            title="영문 소문자로 시작하는 4~20자의 영문 소문자, 숫자, 밑줄(_)" />
        </label>
        <MemberFields />
        <NewPasswordFields label="비밀번호" />
        {error && <div className="error" role="alert">{error}</div>}
        <div className="actions">
          <button type="button" onClick={() => navigate('/hr/list')}>취소</button>
          <button type="submit" className="primary" disabled={submitting}>등록</button>
        </div>
      </form>
    </>
  )
}
