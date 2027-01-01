import { useState, type SubmitEvent } from 'react'
import { errorMessage, signup } from '../api'

type Props = { onSignup: () => void; onCancel: () => void }

// 입력 규칙은 백엔드 SignupRequest 와 같다. 최종 검증은 백엔드가 한다.
export default function SignupPage({ onSignup, onCancel }: Props) {
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (name: string) => String(form.get(name))
    // 비워 둔 선택 항목은 보내지 않는다
    const optional = (name: string) => text(name).trim() || undefined

    setError('')
    if (text('password') !== text('passwordConfirm')) {
      setError('비밀번호가 서로 다릅니다.')
      return
    }
    setSubmitting(true)
    try {
      await signup({
        loginId: text('loginId'),
        password: text('password'),
        name: text('name').trim(),
        phone: text('phone'),
        birthDate: optional('birthDate'),
        email: optional('email'),
        zipCode: optional('zipCode'),
        address: optional('address'),
        addressDetail: optional('addressDetail'),
      })
      onSignup()
    } catch (e) {
      setError(errorMessage(e))
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <form className="login" onSubmit={handleSubmit}>
        <h1>회원가입</h1>
        <label>
          아이디 *
          <input name="loginId" autoComplete="username" autoFocus required pattern="[a-z][a-z0-9_]{3,19}"
            title="영문 소문자로 시작하는 4~20자의 영문 소문자, 숫자, 밑줄(_)" />
        </label>
        <label>
          비밀번호 *
          <input name="password" type="password" autoComplete="new-password" required
            pattern="(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7E]{8,64}" title="영문과 숫자를 포함한 8~64자 (공백·한글 불가)" />
        </label>
        <label>
          비밀번호 확인 *
          <input name="passwordConfirm" type="password" autoComplete="new-password" required />
        </label>
        <label>
          이름 *
          <input name="name" autoComplete="name" required maxLength={50} />
        </label>
        <label>
          휴대폰 *
          <input name="phone" type="tel" autoComplete="tel" required placeholder="010-1234-5678"
            pattern="01[016789]-?[0-9]{3,4}-?[0-9]{4}" title="예: 010-1234-5678" />
        </label>
        <label>
          생년월일
          <input name="birthDate" type="date" autoComplete="bday" />
        </label>
        <label>
          이메일
          <input name="email" type="email" autoComplete="email" maxLength={100} />
        </label>
        <label>
          우편번호
          <input name="zipCode" autoComplete="postal-code" maxLength={10} />
        </label>
        <label>
          주소
          <input name="address" autoComplete="address-line1" maxLength={200} />
        </label>
        <label>
          상세주소
          <input name="addressDetail" autoComplete="address-line2" maxLength={200} />
        </label>
        {error && <div className="message error" role="alert">{error}</div>}
        <button type="submit" disabled={submitting}>가입하기</button>
        <button type="button" className="secondary" onClick={onCancel}>로그인으로 돌아가기</button>
      </form>
    </main>
  )
}
