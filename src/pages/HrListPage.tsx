import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError, errorMessage, getMembers, type Member, type MemberListItem } from '../api'
import HrEditModal from '../components/HrEditModal'
import { formatPhone } from '../format'

type Props = { onExpired: () => void; onSaved: (member: Member) => void }

export default function HrListPage({ onExpired, onSaved }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null)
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

  function handleSaved(saved: Member) {
    setMembers((current) => current && current.map((m) => (m.memberId === saved.memberId ? saved : m)))
    setEditingId(null)
    onSaved(saved)
  }

  return (
    <>
      <div className="page-head">
        <h1>인사관리 리스트</h1>
        {members && <span className="count">{members.length}명</span>}
        <Link to="/hr/new" className="primary-link">직원 등록</Link>
      </div>
      {error && <p role="alert">{error}</p>}
      {!error && members === null && <p>불러오는 중입니다.</p>}
      {members && (
        <div className="list-card">
          <table className="list">
            <thead>
              <tr>
                <th>번호</th>
                <th>직원</th>
                <th>휴대폰</th>
                <th>이메일</th>
                <th>상태</th>
                <th>등록일</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.memberId} onClick={() => setEditingId(member.memberId)}>
                  <td className="muted">{member.memberId}</td>
                  <td>
                    <div className="person">
                      <span className="avatar" aria-hidden="true">{member.name.slice(0, 1)}</span>
                      <div>
                        {/* 키보드로도 열 수 있게 버튼으로 둔다. 클릭은 행이 처리한다 */}
                        <button type="button" aria-haspopup="dialog">{member.name}</button>
                        <span className="muted">{member.loginId}</span>
                      </div>
                    </div>
                  </td>
                  <td>{formatPhone(member.phone)}</td>
                  <td className={member.email ? undefined : 'muted'}>{member.email ?? '-'}</td>
                  <td>
                    <span className={member.status === '01' ? 'badge ok' : 'badge'}>
                      {member.status === '01' ? '정상' : member.status}
                    </span>
                  </td>
                  <td className="muted">{member.createdAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editingId !== null && (
        <HrEditModal
          memberId={editingId}
          onClose={() => setEditingId(null)}
          onExpired={onExpired}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}
