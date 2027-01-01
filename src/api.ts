// 백엔드 API 호출. 개발 서버에서는 vite.config.ts 의 프록시가 /api 를 백엔드로 넘긴다.

const TOKEN_KEY = 'accessToken'

export type Member = {
  memberId: number
  loginId: string
  name: string
  phone: string
  birthDate: string | null
  email: string | null
  zipCode: string | null
  address: string | null
  addressDetail: string | null
  status: string
  createdAt: string
}

// 목록에는 생년월일, 주소가 오지 않는다
export type MemberListItem = Pick<
  Member,
  'memberId' | 'loginId' | 'name' | 'phone' | 'email' | 'status' | 'createdAt'
>

export type MemberInfo = {
  name: string
  phone: string
  birthDate?: string
  email?: string
  zipCode?: string
  address?: string
  addressDetail?: string
}

export type NewMember = MemberInfo & { loginId: string; password: string }

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : '알 수 없는 오류가 발생했습니다.'
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    throw new ApiError(0, '서버에 연결할 수 없습니다.')
  }
  if (response.status === 204) return undefined as T
  // 백엔드가 꺼져 있으면 프록시가 JSON 이 아닌 응답을 준다
  const body = await response.json().catch(() => null)
  if (!response.ok || body === null) {
    throw new ApiError(response.status, body?.message ?? '서버에 연결할 수 없습니다.')
  }
  return body
}

const authHeader = () => ({ Authorization: `Bearer ${sessionStorage.getItem(TOKEN_KEY)}` })

function send<T>(method: 'POST' | 'PUT', path: string, body: unknown, headers: Record<string, string> = {}) {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

// 토큰은 탭을 닫으면 사라지는 sessionStorage 에 둔다 (새로고침에는 유지)
export const hasToken = () => sessionStorage.getItem(TOKEN_KEY) !== null
export const logout = () => sessionStorage.removeItem(TOKEN_KEY)

export async function login(loginId: string, password: string) {
  const { accessToken } = await send<{ accessToken: string }>('POST', '/auth/login', { loginId, password })
  sessionStorage.setItem(TOKEN_KEY, accessToken)
}

function get<T>(path: string) {
  return request<T>(path, { headers: authHeader() })
}

export const getMe = () => get<Member>('/members/me')
export const getMembers = () => get<MemberListItem[]>('/members')
export const getMember = (memberId: number) => get<Member>(`/members/${memberId}`)
export const createMember = (body: NewMember) => send<Member>('POST', '/members', body, authHeader())
export const updateMember = (memberId: number, body: MemberInfo) =>
  send<Member>('PUT', `/members/${memberId}`, body, authHeader())
export const changePassword = (currentPassword: string, newPassword: string) =>
  send<void>('PUT', '/members/me/password', { currentPassword, newPassword }, authHeader())
export const resetPassword = (memberId: number) =>
  send<{ temporaryPassword: string }>('POST', `/members/${memberId}/password-reset`, {}, authHeader())
