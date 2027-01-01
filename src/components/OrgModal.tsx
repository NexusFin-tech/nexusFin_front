import { Input } from '@/components/ui/input'
import { createOrganization, updateOrganization, type Organization } from '../api'
import type { OrgRow } from '../orgTree'
import FormModal from './FormModal'
import { Field, FormSection, Select } from './FormParts'

type Props = {
  /** 고칠 조직. 새로 만들 때는 없다. */
  org?: Organization
  parentId: number | null
  orgs: OrgRow[]
  onClose: () => void
  onExpired: () => void
  onSaved: (name: string) => void
}

export default function OrgModal({ org, parentId, orgs, onClose, onExpired, onSaved }: Props) {
  async function save(form: FormData) {
    const body = { parentId: Number(form.get('parentId')) || null, name: String(form.get('name')).trim() }
    await (org ? updateOrganization(org.orgId, body) : createOrganization(body))
    onSaved(body.name)
  }

  return (
    <FormModal title={org ? '조직 수정' : '조직 추가'} submitLabel={org ? '저장' : '추가'}
      onClose={onClose} onExpired={onExpired} onSubmit={save}>
      <FormSection>
        <Field label="상위 조직" htmlFor="parentId" wide>
          <Select id="parentId" name="parentId" defaultValue={parentId ?? ''}>
            <option value="">없음 (최상위)</option>
            {orgs.filter((other) => other.orgId !== org?.orgId).map((other) => (
              <option key={other.orgId} value={other.orgId}>{'\u3000'.repeat(other.depth) + other.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="조직명" htmlFor="name" required wide>
          <Input id="name" name="name" defaultValue={org?.name} required maxLength={50} pattern=".*\S.*"
            title="조직명을 입력해 주세요" autoComplete="off" autoFocus />
        </Field>
      </FormSection>
    </FormModal>
  )
}
