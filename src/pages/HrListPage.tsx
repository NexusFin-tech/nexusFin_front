import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ApiError, errorMessage, getMembers, type Member, type MemberListItem } from '../api'
import { FormError } from '../components/FormParts'
import HrEditModal from '../components/HrEditModal'
import PageHeader from '../components/PageHeader'
import { formatPhone } from '../format'

type Props = { myId: number; onExpired: () => void; onSaved: (member: Member) => void }

/** 이름, 아이디, 이메일, 휴대폰 번호의 일부로 찾는다. 번호는 하이픈이 있어도 된다. */
function matches(member: MemberListItem, keyword: string) {
  const word = keyword.trim().toLowerCase()
  const digits = word.replace(/-/g, '')
  return (
    [member.name, member.loginId, member.email ?? ''].some((text) => text.toLowerCase().includes(word)) ||
    (/^\d+$/.test(digits) && member.phone.includes(digits))
  )
}

export default function HrListPage({ myId, onExpired, onSaved }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [members, setMembers] = useState<MemberListItem[] | null>(null)
  const [error, setError] = useState('')
  const [keyword, setKeyword] = useState('')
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

  function handleSaved(saved: Member) {
    setMembers((current) => current && current.map((m) => (m.memberId === saved.memberId ? saved : m)))
    setEditingId(null)
    onSaved(saved)
    toast.success(`${saved.name} 님의 정보를 저장했습니다.`)
  }

  return (
    <>
      <PageHeader title="인사관리 리스트">
        <Button asChild>
          <Link to="/hr/new">직원 등록</Link>
        </Button>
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
          <Table className="border-t-2 border-b border-foreground border-b-border tabular-nums [&_td]:h-11 [&_td]:px-3 [&_th]:px-3 [&_th]:text-[13px] [&_th]:font-semibold">
            <TableHeader className="bg-muted">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-16">번호</TableHead>
                <TableHead>이름</TableHead>
                <TableHead>아이디</TableHead>
                <TableHead>휴대폰</TableHead>
                <TableHead>이메일</TableHead>
                <TableHead>상태</TableHead>
                <TableHead>등록일</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {found.length === 0 && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    {keyword.trim() ? '검색 결과가 없습니다.' : '등록된 직원이 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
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
            </TableBody>
          </Table>
        </>
      )}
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
