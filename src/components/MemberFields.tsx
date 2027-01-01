import { Input } from '@/components/ui/input'
import type { Member } from '../api'
import AddressFields from './AddressFields'
import { Field, FormSection } from './FormParts'
import PhoneInput from './PhoneInput'

// 직원 등록과 수정 화면이 함께 쓰는 입력 칸. 규칙은 백엔드와 같고 최종 검증은 백엔드가 한다.
export default function MemberFields({ member }: { member?: Member }) {
  return (
    <FormSection title="인적 사항">
      <Field label="이름" htmlFor="name" required>
        <Input id="name" name="name" defaultValue={member?.name} autoComplete="off" required maxLength={50} />
      </Field>
      <Field label="생년월일" htmlFor="birthDate">
        <Input id="birthDate" name="birthDate" type="date" defaultValue={member?.birthDate ?? ''} />
      </Field>
      <Field label="휴대폰" htmlFor="phone" required>
        <PhoneInput id="phone" defaultValue={member?.phone} />
      </Field>
      <Field label="이메일" htmlFor="email">
        <Input id="email" name="email" type="email" defaultValue={member?.email ?? ''} autoComplete="off" maxLength={100} />
      </Field>
      <AddressFields member={member} />
    </FormSection>
  )
}
