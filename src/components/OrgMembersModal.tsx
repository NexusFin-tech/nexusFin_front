import { useState } from 'react'
import { changeOrganizationMembers, type MemberListItem, type Organization } from '../api'
import CheckList from './CheckList'
import FormModal from './FormModal'

type Props = {
  org: Organization
  orgs: Organization[]
  members: MemberListItem[]
  onClose: () => void
  onExpired: () => void
  onSaved: () => void
}

export default function OrgMembersModal({ org, orgs, members, onClose, onExpired, onSaved }: Props) {
  const [selected, setSelected] = useState(org.memberIds)
  const currentOrg = (memberId: number) => orgs.find((other) => other.memberIds.includes(memberId))?.name

  return (
    <FormModal title={`${org.name} 직원 배정`} submitLabel="저장" onClose={onClose} onExpired={onExpired}
      onSubmit={async () => {
        await changeOrganizationMembers(org.orgId, selected)
        onSaved()
      }}>
      <CheckList title="직원" empty="등록된 직원이 없습니다." selected={selected} onChange={setSelected}
        items={members.map((member) => ({
          id: member.memberId,
          label: `${member.name} (${member.loginId})`,
          note: currentOrg(member.memberId) ?? '소속 없음',
        }))} />
      <p className="mt-2 text-xs text-muted-foreground">직원은 한 조직에만 속합니다. 다른 조직 직원을 선택하면 이 조직으로 옮겨집니다.</p>
    </FormModal>
  )
}
