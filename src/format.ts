/** 1,000 단위로 쉼표를 넣는다. 값이 없으면 - 로 보여 준다. */
export const formatNumber = (value: number | null) => value?.toLocaleString('ko-KR') ?? '-'

// 아래는 값이 없으면 null 을 돌려준다
export const formatWon = (value: number | null) => (value === null ? null : `${value.toLocaleString('ko-KR')}원`)
export const formatPercent = (value: number | null) => (value === null ? null : `${value.toFixed(3)}%`)
export const formatMonths = (value: number | null) => (value === null ? null : `${value}개월`)
export const formatDateTime = (value: string | null) => value && value.slice(0, 16).replace('T', ' ')

export const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
