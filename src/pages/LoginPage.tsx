import { useState, type SubmitEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { errorMessage, getMe, login, type Member } from '../api'
import BrandMotif from '../components/BrandMotif'
import { FormError } from '../components/FormParts'
import Logo from '../components/Logo'

type Props = { notice: string; onLogin: (member: Member) => void }

export default function LoginPage({ notice, onLogin }: Props) {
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
    <main className="grid min-h-dvh lg:grid-cols-[5fr_7fr]">
      <div className="relative hidden overflow-hidden bg-foreground text-white lg:block">
        <BrandMotif className="absolute top-1/2 left-1/2 h-[62%] -translate-x-1/2 -translate-y-1/2 text-[#6ea0ff]" />
        <div className="absolute top-10 left-10">
          <p className="text-2xl font-bold tracking-tight">NexusFin</p>
          <p className="mt-1 text-sm text-white/75">여신전산 시스템</p>
        </div>
      </div>
      <div className="grid place-items-center p-6">
        <form className="grid w-full max-w-80 gap-5" onSubmit={handleSubmit}>
          <div className="mb-3">
            <div className="mb-8 lg:hidden">
              <Logo size={44} />
            </div>
            <h1 className="text-[26px] font-bold tracking-tight">로그인</h1>
            <p className="mt-1.5 text-sm text-muted-foreground lg:hidden">NexusFin 여신전산 시스템</p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="userId" className="font-semibold">아이디</Label>
            <Input id="userId" name="userId" className="h-11" autoComplete="username" autoFocus required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password" className="font-semibold">비밀번호</Label>
            <Input id="password" name="password" type="password" className="h-11" autoComplete="current-password" required />
          </div>
          {error ? <FormError message={error} /> : notice && <p role="status" className="text-sm font-medium text-primary">{notice}</p>}
          <Button type="submit" className="mt-1 h-11 text-[15px] font-semibold" disabled={submitting}>로그인</Button>
        </form>
      </div>
    </main>
  )
}
