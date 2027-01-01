import { useEffect, useState } from 'react'
import { ApiError, errorMessage, getMembers, type MemberListItem } from '../api'
import { formatPhone } from '../format'

type Props = { onExpired: () => void }

export default function HrListPage({ onExpired }: Props) {
  const [members, setMembers] = useState<MemberListItem[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getMembers()
      .then(setMembers)
      .catch((e) => {
        if (e instanceof ApiError && e.status === 401) onExpired()
        else setError(errorMessage(e))
      })
    // 화면에 들어올 때 한 번만 조회한다
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <h1>인사관리 리스트</h1>
      {error && <p role="alert">{error}</p>}
      {!error && members === null && <p>불러오는 중입니다.</p>}
      {members && (
        <>
          <p>총 {members.length}명</p>
          <table className="list">
            <thead>
              <tr>
                <th>번호</th>
                <th>아이디</th>
                <th>이름</th>
                <th>휴대폰</th>
                <th>이메일</th>
                <th>상태</th>
                <th>등록일</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.memberId}>
                  <td>{member.memberId}</td>
                  <td>{member.loginId}</td>
                  <td>{member.name}</td>
                  <td>{formatPhone(member.phone)}</td>
                  <td>{member.email ?? '-'}</td>
                  <td>{member.status === '01' ? '정상' : member.status}</td>
                  <td>{member.createdAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  )
}
