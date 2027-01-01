import type { LoanListItem } from '../api'
import type { LoanFilter } from '../loanFilter'
import { Row, Select } from './FormParts'
import { RangeRow } from './ListFilter'

type Props = { loans: LoanListItem[]; filter: LoanFilter; onChange: (patch: Partial<LoanFilter>) => void }

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 15)
const withCommas = (value: string) => value && Number(value).toLocaleString('ko-KR')
// 숫자와 소수점 하나, 소수점 아래 세 자리까지만 받는다
const decimal = (text: string) => /^\d{0,2}(\.\d{0,3})?/.exec(text.replace(/[^\d.]/g, ''))![0]
const distinct = (values: (string | null)[]) => [...new Set(values.filter((value) => value !== null))]

export default function LoanFilterForm({ loans, filter, onChange }: Props) {
  const methods = distinct(loans.map((loan) => loan.repayMethod)).sort()
  const days = [...new Set(distinct(loans.map((loan) => loan.repayDay)).map(Number))].sort((a, b) => a - b)
  const range = { filter, onChange }
  const money = { ...range, parse: digits, format: withCommas, unit: '원', inputMode: 'numeric' } as const

  return (
    <div>
      <Row label="상환">
        <div className="flex gap-1.5">
          <Select aria-label="상환방식" value={filter.repayMethod} onChange={(event) => onChange({ repayMethod: event.target.value })}>
            <option value="">전체 방식</option>
            {methods.map((method) => <option key={method}>{method}</option>)}
          </Select>
          <Select aria-label="상환일" value={filter.repayDay} onChange={(event) => onChange({ repayDay: event.target.value })}>
            <option value="">전체 상환일</option>
            {days.map((day) => <option key={day} value={day}>매월 {day}일</option>)}
          </Select>
        </div>
      </Row>
      <RangeRow label="원금" from="amountFrom" to="amountTo" {...money} />
      <RangeRow label="잔액" from="balanceFrom" to="balanceTo" {...money} />
      <RangeRow label="실행일" from="startFrom" to="startTo" type="date" {...range} />
      <RangeRow label="만기일" from="endFrom" to="endTo" type="date" {...range} />
      <RangeRow label="금리" from="rateFrom" to="rateTo" parse={decimal} unit="%" inputMode="decimal" {...range} />
    </div>
  )
}
