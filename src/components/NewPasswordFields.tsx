import { Input } from '@/components/ui/input'
import { Field, Hint } from './FormParts'

// 새 비밀번호와 확인 칸. 직원 등록과 비밀번호 변경이 함께 쓴다.
export default function NewPasswordFields({ label, wide }: { label: string; wide?: boolean }) {
  return (
    <>
      <Field label={label} htmlFor="password" required wide={wide}>
        <Input id="password" name="password" type="password" autoComplete="new-password" required
          aria-describedby="password-hint"
          pattern="(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7E]{8,64}" title="영문과 숫자를 포함한 8~64자 (공백·한글 불가)" />
        <Hint id="password-hint">영문과 숫자를 포함한 8~64자</Hint>
      </Field>
      <Field label={`${label} 확인`} htmlFor="passwordConfirm" required wide={wide}>
        <Input id="passwordConfirm" name="passwordConfirm" type="password" autoComplete="new-password" required />
      </Field>
    </>
  )
}
