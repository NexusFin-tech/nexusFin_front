import type { SubmitEvent } from 'react'
import Logo from '../components/Logo'

type Props = { onLogin: (userId: string) => void }

export default function LoginPage({ onLogin }: Props) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    // TODO: 백엔드 로그인 API가 완성되면 여기서 아이디와 비밀번호를 확인한다
    const form = new FormData(event.currentTarget)
    onLogin(String(form.get('userId')))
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
        <button type="submit">로그인</button>
      </form>
    </main>
  )
}
