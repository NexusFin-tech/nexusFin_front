import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, createMember, errorMessage } from '../api'

type Props = { onExpired: () => void }

// 입력 규칙은 백엔드 SignupRequest 와 같다. 최종 검증은 백엔드가 한다.
export default function HrNewPage({ onExpired }: Props) {
  const navigate = useNavigate()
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
      await createMember({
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
        <label>
          이름 *
          <input name="name" autoComplete="off" required maxLength={50} />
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
          휴대폰 *
          <input name="phone" type="tel" autoComplete="off" required placeholder="010-1234-5678"
            pattern="01[016789]-?[0-9]{3,4}-?[0-9]{4}" title="예: 010-1234-5678" />
        </label>
        <label>
          생년월일
          <input name="birthDate" type="date" />
        </label>
        <label>
          이메일
          <input name="email" type="email" autoComplete="off" maxLength={100} />
        </label>
        <label>
          우편번호
          <input name="zipCode" autoComplete="off" maxLength={10} />
        </label>
        <label>
          주소
          <input name="address" autoComplete="off" maxLength={200} />
        </label>
        <label>
          상세주소
          <input name="addressDetail" autoComplete="off" maxLength={200} />
        </label>
        {error && <div className="error" role="alert">{error}</div>}
        <div className="actions">
          <button type="button" onClick={() => navigate('/hr/list')}>취소</button>
          <button type="submit" className="primary" disabled={submitting}>등록</button>
        </div>
      </form>
    </>
  )
}
