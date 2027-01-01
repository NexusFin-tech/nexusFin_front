/** 1,000 단위로 쉼표를 넣는다. 값이 없으면 - 로 보여 준다. */
export const formatNumber = (value: number | null) => value?.toLocaleString('ko-KR') ?? '-'

export const formatPhone = (phone: string) => phone.replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
