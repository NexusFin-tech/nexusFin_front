import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError, createMember, errorMessage } from '../api'
import { Field, FormError, FormSection, Hint } from '../components/FormParts'
import MemberFields from '../components/MemberFields'
import NewPasswordFields from '../components/NewPasswordFields'
import PageHeader from '../components/PageHeader'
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
      toast.success('직원을 등록했습니다.')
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
    <form onSubmit={handleSubmit}>
      <PageHeader title="직원 등록" />
      <div className="grid items-start gap-8 xl:grid-cols-[2fr_3fr]">
        <FormSection title="계정">
          <Field label="아이디" htmlFor="loginId" required wide>
            <Input id="loginId" name="loginId" className="sm:max-w-60" autoComplete="off" autoFocus required pattern="[a-z][a-z0-9_]{3,19}"
              aria-describedby="loginId-hint" title="영문 소문자로 시작하는 4~20자의 영문 소문자, 숫자, 밑줄(_)" />
            <Hint id="loginId-hint">영문 소문자로 시작하는 4~20자 (소문자, 숫자, 밑줄). 등록한 뒤에는 바꿀 수 없습니다.</Hint>
          </Field>
          <NewPasswordFields label="비밀번호" wide />
        </FormSection>
        <MemberFields />
      </div>
      <div className="mt-6 flex items-center justify-end gap-2">
        <div className="mr-auto">
          <FormError message={error} />
        </div>
        <Button type="button" variant="outline" onClick={() => navigate('/hr/list')}>취소</Button>
        <Button type="submit" disabled={submitting}>등록</Button>
      </div>
    </form>
  )
}
