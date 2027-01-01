// 목록 화면의 검색조건이 함께 쓰는 함수. 조건 값은 모두 문자열이고, 비어 있으면 쓰지 않는다.

/** 지금 쓰는 상세조건 하나. clear 를 적용하면 그 조건이 빠진다. */
export type Condition<F> = { text: string; clear: Partial<F> }

export const statusName = (names: Record<string, string>, status: string | null) => (status === null ? '미지정' : (names[status] ?? status))

/** 양 끝을 포함한다. 범위를 정했는데 값이 없는 행은 뺀다. 날짜는 YYYY-MM-DD 라 글자 그대로 비교한다. */
export function inRange(value: number | string | null, from: string, to: string) {
  if (!from && !to) return true
  if (value === null) return false
  return typeof value === 'number'
    ? (!from || value >= Number(from)) && (!to || value <= Number(to))
    : (!from || value >= from) && (!to || value <= to)
}

/** 번호나 휴대폰으로 찾는다. 번호는 정확히, 휴대폰은 일부만 맞아도 된다. 하이픈이 있어도 된다. */
export function matchesNumber(keyword: string, id: number, phone: string | null) {
  const digits = keyword.trim().replace(/-/g, '')
  return /^\d+$/.test(digits) && (String(id) === digits || Boolean(phone?.includes(digits)))
}

export function rangeCondition<F extends Record<string, string>>(
  filter: F, label: string, from: keyof F, to: keyof F, format: (value: string) => string = (value) => value,
): Condition<F>[] {
  const [start, end] = [filter[from], filter[to]]
  if (!start && !end) return []
  return [{ text: `${label} ${start && format(start)} ~ ${end && format(end)}`, clear: { [from]: '', [to]: '' } as Partial<F> }]
}

export function valueCondition<F extends Record<string, string>>(
  filter: F, key: keyof F, format: (value: string) => string = (value) => value,
): Condition<F>[] {
  return filter[key] ? [{ text: format(filter[key]), clear: { [key]: '' } as Partial<F> }] : []
}
