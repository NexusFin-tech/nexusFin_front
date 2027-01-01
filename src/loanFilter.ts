import type { LoanListItem } from './api'
import { inRange, matchesNumber, rangeCondition, valueCondition } from './listFilter'

/** 채권 검색조건. 비어 있는 조건은 쓰지 않는다. 금액은 쉼표 없는 숫자, 날짜는 YYYY-MM-DD. */
export const EMPTY_FILTER = {
  keyword: '',
  repayMethod: '',
  repayDay: '',
  amountFrom: '',
  amountTo: '',
  balanceFrom: '',
  balanceTo: '',
  rateFrom: '',
  rateTo: '',
  startFrom: '',
  startTo: '',
  endFrom: '',
  endTo: '',
}

export type LoanFilter = typeof EMPTY_FILTER

// loan_info.status 코드. TODO: 팀에서 코드를 확정하면 맞춘다.
export const LOAN_STATUS: Record<string, string> = {
  '01': '정상',
  '02': '연체',
  '03': '화해',
  '04': '신복',
  '05': '회생',
  '06': '파산',
  '07': '상각',
  '08': '매각',
  '09': '완납',
}

export function matches(loan: LoanListItem, filter: LoanFilter) {
  const word = filter.keyword.trim()
  return (
    (loan.customerName.includes(word) || matchesNumber(word, loan.loanId, loan.customerPhone)) &&
    (!filter.repayMethod || loan.repayMethod === filter.repayMethod) &&
    (!filter.repayDay || Number(loan.repayDay) === Number(filter.repayDay)) &&
    inRange(loan.loanAmount, filter.amountFrom, filter.amountTo) &&
    inRange(loan.balance, filter.balanceFrom, filter.balanceTo) &&
    inRange(loan.rate, filter.rateFrom, filter.rateTo) &&
    inRange(loan.startDate, filter.startFrom, filter.startTo) &&
    inRange(loan.endDate, filter.endFrom, filter.endTo)
  )
}

export function conditionsOf(filter: LoanFilter) {
  const won = (value: string) => `${Number(value).toLocaleString('ko-KR')}원`
  return [
    ...valueCondition(filter, 'repayMethod'),
    ...valueCondition(filter, 'repayDay', (day) => `매월 ${day}일`),
    ...rangeCondition(filter, '원금', 'amountFrom', 'amountTo', won),
    ...rangeCondition(filter, '잔액', 'balanceFrom', 'balanceTo', won),
    ...rangeCondition(filter, '실행일', 'startFrom', 'startTo'),
    ...rangeCondition(filter, '만기일', 'endFrom', 'endTo'),
    ...rangeCondition(filter, '금리', 'rateFrom', 'rateTo', (rate) => `${rate}%`),
  ]
}
