import type { Member } from '../api'
import { formatPhone } from '../format'

type Props = { member: Member }

export default function MyInfoPage({ member }: Props) {
  const address = [member.zipCode && `(${member.zipCode})`, member.address, member.addressDetail]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <h1>내 정보</h1>
      <dl className="info">
        <dt>아이디</dt>
        <dd>{member.loginId}</dd>
        <dt>이름</dt>
        <dd>{member.name}</dd>
        <dt>휴대폰</dt>
        <dd>{formatPhone(member.phone)}</dd>
        <dt>생년월일</dt>
        <dd>{member.birthDate ?? '-'}</dd>
        <dt>이메일</dt>
        <dd>{member.email ?? '-'}</dd>
        <dt>주소</dt>
        <dd>{address || '-'}</dd>
        <dt>가입일</dt>
        <dd>{member.createdAt.slice(0, 10)}</dd>
      </dl>
    </>
  )
}
