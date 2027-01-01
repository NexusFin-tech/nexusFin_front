import { useState, type SubmitEvent } from 'react'
import { errorMessage, getMe, login, type Member } from '../api'
import Logo from '../components/Logo'

type Props = { notice: string; onLogin: (member: Member) => void; onSignup: () => void }

export default function LoginPage({ notice, onLogin, onSignup }: Props) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError('')
    setSubmitting(true)
    try {
      await login(String(form.get('userId')), String(form.get('password')))
      onLogin(await getMe())
    } catch (e) {
      setError(errorMessage(e))
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <form className="login" onSubmit={handleSubmit}>
        <Logo size={64} />
        <h1>NexusFin</h1>
        <p>여신전산 시스템</p>
        <label>
          아이디
          <input name="userId" autoComplete="username" autoFocus required />
        </label>
        <label>
          비밀번호
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error ? (
          <div className="message error" role="alert">{error}</div>
        ) : (
          notice && <div className="message" role="status">{notice}</div>
        )}
        <button type="submit" disabled={submitting}>로그인</button>
        <button type="button" className="secondary" onClick={onSignup}>회원가입</button>
      </form>
    </main>
  )
}
