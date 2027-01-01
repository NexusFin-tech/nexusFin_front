import { useState, type SubmitEvent } from 'react'
import { ApiError, changePassword, errorMessage } from '../api'
import NewPasswordFields from './NewPasswordFields'

type Props = { onDone: () => void; onCancel: () => void; onExpired: () => void }

export default function ChangePasswordForm({ onDone, onCancel, onExpired }: Props) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    setError('')
    if (password !== form.get('passwordConfirm')) {
      setError('새 비밀번호가 서로 다릅니다.')
      return
    }
    setSubmitting(true)
    try {
      await changePassword(String(form.get('currentPassword')), password)
      onDone()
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
    <form className="form narrow" onSubmit={handleSubmit}>
      <label>
        현재 비밀번호 *
        <input name="currentPassword" type="password" autoComplete="current-password" autoFocus required />
      </label>
      <NewPasswordFields label="새 비밀번호" />
      {error && <div className="error" role="alert">{error}</div>}
      <div className="actions">
        <button type="button" onClick={onCancel}>취소</button>
        <button type="submit" className="primary" disabled={submitting}>변경</button>
      </div>
    </form>
  )
}
