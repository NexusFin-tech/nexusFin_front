import type { CustomerListItem } from './api'
import { inRange, matchesNumber, rangeCondition, valueCondition } from './listFilter'

/** 고객 검색조건. phone 과 email 은 등록 여부로, 'Y' 면 있는 고객, 'N' 이면 없는 고객만 찾는다. */
export const EMPTY_FILTER = {
  keyword: '',
  address: '',
  phone: '',
  email: '',
  birthFrom: '',
  birthTo: '',
  createdFrom: '',
  createdTo: '',
}

export type CustomerFilter = typeof EMPTY_FILTER

// cust_info.status 코드. TODO: 팀에서 코드를 확정하면 맞춘다.
export const CUSTOMER_STATUS: Record<string, string> = { '01': '정상' }

const registered = (value: string | null, wanted: string) => !wanted || (wanted === 'Y') === Boolean(value)

export function matches(customer: CustomerListItem, filter: CustomerFilter) {
  const word = filter.keyword.trim().toLowerCase()
  return (
    (customer.name.toLowerCase().includes(word) ||
      Boolean(customer.email?.toLowerCase().includes(word)) ||
      matchesNumber(word, customer.customerId, customer.phone)) &&
    (customer.address ?? '').includes(filter.address.trim()) &&
    registered(customer.phone, filter.phone) &&
    registered(customer.email, filter.email) &&
    inRange(customer.birthDate, filter.birthFrom, filter.birthTo) &&
    inRange(customer.createdAt.slice(0, 10), filter.createdFrom, filter.createdTo)
  )
}

export function conditionsOf(filter: CustomerFilter) {
  const yesNo = (label: string) => (value: string) => `${label} ${value === 'Y' ? '있음' : '없음'}`
  return [
    ...valueCondition(filter, 'address', (value) => `주소 ${value}`),
    ...valueCondition(filter, 'phone', yesNo('휴대폰')),
    ...valueCondition(filter, 'email', yesNo('이메일')),
    ...rangeCondition(filter, '생년월일', 'birthFrom', 'birthTo'),
    ...rangeCondition(filter, '등록일', 'createdFrom', 'createdTo'),
  ]
}
