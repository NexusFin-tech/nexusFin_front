import type { MemberInfo } from './api'

/** MemberFields 의 입력값을 읽는다. 비워 둔 선택 항목은 보내지 않는다. */
export function readMemberInfo(form: FormData): MemberInfo {
  const text = (name: string) => String(form.get(name)).trim()
  const optional = (name: string) => text(name) || undefined
  return {
    name: text('name'),
    phone: text('phone'),
    birthDate: optional('birthDate'),
    email: optional('email'),
    zipCode: optional('zipCode'),
    address: optional('address'),
    addressDetail: optional('addressDetail'),
  }
}
