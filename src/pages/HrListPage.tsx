import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import { ApiError, errorMessage, getMembers, type Member, type MemberListItem } from '../api'
import { FormError } from '../components/FormParts'
import HrEditModal from '../components/HrEditModal'
import HrNewModal from '../components/HrNewModal'
import ListTable from '../components/ListTable'
import PageHeader from '../components/PageHeader'
import { formatPhone } from '../format'

type Props = { title: string; myId: number; onExpired: () => void; onSaved: (member: Member) => void }

const COLUMNS = [
  { title: '번호', className: 'w-16' },
  { title: '이름' },
  { title: '아이디' },
  { title: '휴대폰' },
  { title: '이메일' },
  { title: '상태' },
  { title: '등록일' },
]

/** 이름, 아이디, 이메일, 휴대폰 번호의 일부로 찾는다. 번호는 하이픈이 있어도 된다. */
function matches(member: MemberListItem, keyword: string) {
  const word = keyword.trim().toLowerCase()
  const digits = word.replace(/-/g, '')
  return (
    [member.name, member.loginId, member.email ?? ''].some((text) => text.toLowerCase().includes(word)) ||
    (/^\d+$/.test(digits) && member.phone.includes(digits))
  )
}

export default function HrListPage({ title, myId, onExpired, onSaved }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [members, setMembers] = useState<MemberListItem[] | null>(null)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
  const [creating, setCreating] = useState(false)
  const found = members?.filter((member) => matches(member, keyword)) ?? []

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

  function handleCreated(created: Member) {
    setMembers((current) => current && [...current, created])
    setCreating(false)
    setKeyword('') // 검색 중이었어도 새 직원이 목록에 보이게 한다
    toast.success(`${created.name} 님을 등록했습니다.`)
  }

  function handleSaved(saved: Member) {
    setMembers((current) => current && current.map((m) => (m.memberId === saved.memberId ? saved : m)))
    setEditingId(null)
    onSaved(saved)
    toast.success(`${saved.name} 님의 정보를 저장했습니다.`)
  }

  return (
    <>
      <PageHeader title={title}>
        <Button type="button" aria-haspopup="dialog" onClick={() => setCreating(true)}>직원 등록</Button>
      </PageHeader>
      <FormError message={error} />
      {!error && members === null && <p className="text-sm text-muted-foreground">불러오는 중입니다.</p>}
      {members && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Input type="search" aria-label="직원 검색" placeholder="이름, 아이디, 휴대폰, 이메일 검색" className="sm:w-80"
              value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            <p role="status" className="text-sm text-muted-foreground">
              {keyword.trim() ? '검색 결과' : '전체'} <strong className="text-foreground">{found.length}</strong>명
            </p>
          </div>
          <ListTable columns={COLUMNS} empty={found.length > 0 ? null : keyword.trim() ? '검색 결과가 없습니다.' : '등록된 직원이 없습니다.'}>
            {found.map((member) => (
              <TableRow key={member.memberId} className="group/row cursor-pointer hover:bg-accent" onClick={() => setEditingId(member.memberId)}>
                <TableCell className="text-muted-foreground">{member.memberId}</TableCell>
                <TableCell>
                  {/* 키보드로도 열 수 있게 버튼으로 둔다. 클릭은 행이 처리한다 */}
                  <button type="button" aria-haspopup="dialog" className="font-semibold underline-offset-4 group-hover/row:underline">
                    {member.name}
                  </button>
                </TableCell>
                <TableCell>{member.loginId}</TableCell>
                <TableCell>{formatPhone(member.phone)}</TableCell>
                <TableCell className={member.email ? undefined : 'text-muted-foreground'}>{member.email ?? '-'}</TableCell>
                <TableCell className={member.status === '01' ? undefined : 'font-semibold text-destructive'}>
                  {member.status === '01' ? '정상' : member.status}
                </TableCell>
                <TableCell className="text-muted-foreground">{member.createdAt.slice(0, 10)}</TableCell>
              </TableRow>
            ))}
          </ListTable>
        </>
      )}
      {creating && <HrNewModal onClose={() => setCreating(false)} onExpired={onExpired} onCreated={handleCreated} />}
      {editingId !== null && (
        <HrEditModal
          memberId={editingId}
          isMe={editingId === myId}
          onClose={() => setEditingId(null)}
          onExpired={onExpired}
          onSaved={handleSaved}
        />
      )}
    </>
  )
}
