// DB 코드값의 이름. 표에 없는 코드는 코드 그대로 보여 준다.

export const BANK: Record<string, string> = {
  '002': '산업은행', '003': '기업은행', '004': '국민은행', '007': '수협은행', '011': '농협은행', '020': '우리은행',
  '023': 'SC제일은행', '027': '한국씨티은행', '031': 'iM뱅크', '032': '부산은행', '034': '광주은행', '035': '제주은행',
  '037': '전북은행', '039': '경남은행', '045': '새마을금고', '048': '신협', '071': '우체국', '081': '하나은행',
  '088': '신한은행', '089': '케이뱅크', '090': '카카오뱅크', '092': '토스뱅크',
}

// 아래 셋은 ERD 에 정해진 코드
export const CHANNEL: Record<string, string> = { '01': '영업점', '02': '인터넷', '03': '모바일', '04': '전화' }
export const COLLATERAL: Record<string, string> = { '01': '아파트', '02': '기타부동산', '03': '예적금', '04': '차량' }
export const APPLICATION_STATUS: Record<string, string> = {
  '01': '접수', '02': '서류검토', '03': '심사중', '04': '승인', '05': '거절', '06': '취소', '07': '계약전환',
}

// TODO: 팀에서 코드를 확정하면 맞춘다. 지금은 샘플 데이터에 쓴 임시 코드다.
export const TRADE_TYPE: Record<string, string> = { '01': '실행', '02': '상환' }
export const TRADE_STATUS: Record<string, string> = { '01': '정상' }

export const codeName = (names: Record<string, string>, code: string | null) => code && (names[code] ?? code)
export const yesNo = (value: string | null, yes = '예', no = '아니요') => (value === 'Y' ? yes : value === 'N' ? no : value)
