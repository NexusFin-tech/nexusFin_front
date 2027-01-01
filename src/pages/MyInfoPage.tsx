import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import type { Member } from '../api'
import ChangePasswordForm from '../components/ChangePasswordForm'
import { FormSection, Row } from '../components/FormParts'
import PageHeader from '../components/PageHeader'
import { formatPhone } from '../format'

type Props = { member: Member; onExpired: () => void }

export default function MyInfoPage({ member, onExpired }: Props) {
  const [changing, setChanging] = useState(false)
  const address = [member.zipCode && `(${member.zipCode})`, member.address, member.addressDetail]
    .filter(Boolean)
    .join(' ')
  const rows = [
    ['아이디', member.loginId],
    ['이름', member.name],
    ['휴대폰', formatPhone(member.phone)],
    ['생년월일', member.birthDate ?? '-'],
    ['이메일', member.email ?? '-'],
    ['가입일', member.createdAt.slice(0, 10)],
    ['주소', address || '-'],
  ]

  return (
    <div>
      <PageHeader title="내 정보" />
      <FormSection className="xl:grid-cols-3">
        {rows.map(([label, value]) => (
          <Row key={label} label={label} wide={label === '주소'}>
            <span className="py-1 break-words">{value}</span>
          </Row>
        ))}
        <Row label="비밀번호" wide>
          <div>
            <Button type="button" variant="outline" aria-label="비밀번호 변경" onClick={() => setChanging(true)} disabled={changing}>변경</Button>
          </div>
        </Row>
      </FormSection>
      {changing && (
        <div className="mt-10 max-w-md">
          <ChangePasswordForm
            onDone={() => {
              setChanging(false)
              toast.success('비밀번호가 변경되었습니다.')
            }}
            onCancel={() => setChanging(false)}
            onExpired={onExpired}
          />
        </div>
      )}
    </div>
  )
}
