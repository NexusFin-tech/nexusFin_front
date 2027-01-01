import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { ApiError, deleteOrganization, errorMessage, getMembers, getOrganizations, type Organization } from '../api'
import ConfirmDelete from '../components/ConfirmDelete'
import ListTable from '../components/ListTable'
import LoadState from '../components/LoadState'
import OrgMembersModal from '../components/OrgMembersModal'
import OrgModal from '../components/OrgModal'
import PageHeader from '../components/PageHeader'
import { toRows } from '../orgTree'
import { useLoad } from '../useLoad'

const COLUMNS = [
  { title: '조직명' },
  { title: '인원', className: 'w-20 text-right' },
  { title: '소속 직원' },
  { title: '관리', className: 'w-80' },
]

const load = async () => {
  const [orgs, members] = await Promise.all([getOrganizations(), getMembers()])
  return { orgs, members }
}

export default function OrgListPage({ title, onExpired }: { title: string; onExpired: () => void }) {
  const { data, error, reload } = useLoad(load, onExpired)
  const [editing, setEditing] = useState<{ org?: Organization; parentId: number | null } | null>(null)
  const [assigning, setAssigning] = useState<Organization | null>(null)
  const [deleting, setDeleting] = useState<Organization | null>(null)
  const rows = data ? toRows(data.orgs) : []

  function handleSaved(message: string) {
    setEditing(null)
    setAssigning(null)
    toast.success(message)
    void reload()
  }

  async function handleDelete(org: Organization) {
    try {
      await deleteOrganization(org.orgId)
      toast.success(`${org.name} 조직을 삭제했습니다.`)
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onExpired()
        return
      }
      toast.error(errorMessage(e))
    }
    await reload()
  }

  return (
    <>
      <PageHeader title={title}>
        <Button type="button" aria-haspopup="dialog" disabled={!data} onClick={() => setEditing({ parentId: null })}>조직 추가</Button>
      </PageHeader>
      <LoadState loading={data === null} error={error} />
      {data && (
        <ListTable columns={COLUMNS} empty={rows.length > 0 ? null : '등록된 조직이 없습니다. 조직 추가를 눌러 만들어 주세요.'}>
          {rows.map((org) => {
            const names = data.members.filter((member) => org.memberIds.includes(member.memberId)).map((member) => member.name)
            const isEmpty = org.memberIds.length === 0 && !data.orgs.some((other) => other.parentId === org.orgId)
            return (
              <TableRow key={org.orgId} className="hover:bg-accent">
                <TableCell className={org.depth === 0 ? 'font-bold' : undefined} style={{ paddingLeft: `${0.75 + org.depth * 1.5}rem` }}>{org.name}</TableCell>
                <TableCell className="text-right">{org.memberIds.length}명</TableCell>
                <TableCell className="max-w-80 truncate text-muted-foreground" title={names.join(', ')}>{names.join(', ') || '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    <Button type="button" variant="outline" size="sm" aria-label={`${org.name} 직원 배정`} onClick={() => setAssigning(org)}>직원 배정</Button>
                    <Button type="button" variant="outline" size="sm" aria-label={`${org.name} 수정`} onClick={() => setEditing({ org, parentId: org.parentId })}>수정</Button>
                    <Button type="button" variant="outline" size="sm" aria-label={`${org.name}에 하위 조직 추가`} onClick={() => setEditing({ parentId: org.orgId })}>하위 조직 추가</Button>
                    {isEmpty && (
                      <Button type="button" variant="outline" size="sm" className="text-destructive hover:text-destructive"
                        aria-label={`${org.name} 삭제`} onClick={() => setDeleting(org)}>삭제</Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </ListTable>
      )}
      {editing && (
        <OrgModal {...editing} orgs={rows} onClose={() => setEditing(null)} onExpired={onExpired}
          onSaved={(name) => handleSaved(`${name} 조직을 저장했습니다.`)} />
      )}
      {assigning && data && (
        <OrgMembersModal org={assigning} {...data} onClose={() => setAssigning(null)} onExpired={onExpired}
          onSaved={() => handleSaved(`${assigning.name} 직원을 저장했습니다.`)} />
      )}
      {deleting && (
        <ConfirmDelete title={`${deleting.name} 조직을 삭제할까요?`} description="이 조직에 준 메뉴 권한도 함께 지워지고 되돌릴 수 없습니다."
          onClose={() => setDeleting(null)} onConfirm={() => void handleDelete(deleting)} />
      )}
    </>
  )
}
