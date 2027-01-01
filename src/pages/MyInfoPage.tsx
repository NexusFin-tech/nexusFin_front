import { useState } from 'react'
import type { Member } from '../api'
import ChangePasswordForm from '../components/ChangePasswordForm'
import { formatPhone } from '../format'

type Props = { member: Member; onExpired: () => void }

export default function MyInfoPage({ member, onExpired }: Props) {
  const [changing, setChanging] = useState(false)
  const [changed, setChanged] = useState(false)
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
      {changing ? (
        <ChangePasswordForm
          onDone={() => {
            setChanging(false)
            setChanged(true)
          }}
          onCancel={() => setChanging(false)}
          onExpired={onExpired}
        />
      ) : (
        <div className="info-actions">
          {changed && <span role="status">비밀번호가 변경되었습니다.</span>}
          <button
            type="button"
            onClick={() => {
              setChanged(false)
              setChanging(true)
            }}
          >
            비밀번호 변경
          </button>
        </div>
      )}
    </>
  )
}
