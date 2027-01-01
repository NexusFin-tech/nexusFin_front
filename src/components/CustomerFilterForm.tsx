import { Input } from '@/components/ui/input'
import type { CustomerFilter } from '../customerFilter'
import { Field, Row, Select } from './FormParts'
import { RangeRow } from './ListFilter'

type Props = { filter: CustomerFilter; onChange: (patch: Partial<CustomerFilter>) => void }

export default function CustomerFilterForm({ filter, onChange }: Props) {
  const range = { filter, onChange, type: 'date' }
  return (
    <div>
      <Field label="주소" htmlFor="address">
        <Input id="address" placeholder="예: 서울 중구" autoComplete="off" value={filter.address}
          onChange={(event) => onChange({ address: event.target.value })} />
      </Field>
      <Row label="연락처">
        <div className="flex gap-1.5">
          {([['phone', '휴대폰'], ['email', '이메일']] as const).map(([key, label]) => (
            <Select key={key} aria-label={`${label} 등록 여부`} value={filter[key]} onChange={(event) => onChange({ [key]: event.target.value })}>
              <option value="">{label} 전체</option>
              <option value="Y">{label} 있음</option>
              <option value="N">{label} 없음</option>
            </Select>
          ))}
        </div>
      </Row>
      <RangeRow label="생년월일" from="birthFrom" to="birthTo" {...range} />
      <RangeRow label="등록일" from="createdFrom" to="createdTo" {...range} />
    </div>
  )
}
