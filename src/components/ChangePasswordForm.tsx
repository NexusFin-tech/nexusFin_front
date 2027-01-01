import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ApiError, changePassword, errorMessage } from '../api'
import { Field, FormError, FormSection } from './FormParts'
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
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <h2 className="text-lg font-bold">비밀번호 변경</h2>
      <FormSection>
        <Field label="현재 비밀번호" htmlFor="currentPassword" required wide>
          <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" autoFocus required />
        </Field>
        <NewPasswordFields label="새 비밀번호" wide />
      </FormSection>
      <div className="flex items-center justify-end gap-2">
        <div className="mr-auto">
          <FormError message={error} />
        </div>
        <Button type="button" variant="outline" onClick={onCancel}>취소</Button>
        <Button type="submit" disabled={submitting}>변경</Button>
      </div>
    </form>
  )
}
