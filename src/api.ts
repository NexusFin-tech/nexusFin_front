// 백엔드 API 호출. 개발 서버에서는 vite.config.ts 의 프록시가 /api 를 백엔드로 넘긴다.

const TOKEN_KEY = 'accessToken'
const EXPIRES_KEY = 'accessTokenExpiresAt'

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

function send<T>(method: 'POST' | 'PUT' | 'DELETE', path: string, body: unknown, headers: Record<string, string> = {}) {
  return request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

// 토큰은 탭을 닫으면 사라지는 sessionStorage 에 둔다 (새로고침에는 유지)
export const hasToken = () => sessionStorage.getItem(TOKEN_KEY) !== null && getExpiresAt() > Date.now()
export function logout() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(EXPIRES_KEY)
}

/** 로그인이 끝나는 시각(ms). 로그인하지 않았으면 0. */
export const getExpiresAt = () => Number(sessionStorage.getItem(EXPIRES_KEY))

/**
 * 팝업 창은 연 창의 로그인을 따라간다. 연 창에서 시간을 늘렸으면 함께 늘리고, 로그아웃했으면 false 를 돌려준다.
 * 팝업이 아니거나 연 창이 이미 닫혔으면 아무것도 하지 않는다.
 */
export function followOpener() {
  const opener = window.opener as Window | null
  if (!opener || opener.closed) return true
  try {
    const token = opener.sessionStorage.getItem(TOKEN_KEY)
    if (token === null) return false
    const expires = opener.sessionStorage.getItem(EXPIRES_KEY)
    if (Number(expires) > getExpiresAt()) {
      sessionStorage.setItem(TOKEN_KEY, token)
      sessionStorage.setItem(EXPIRES_KEY, String(expires))
    }
  } catch {
    // 다른 사이트가 연 창이면 읽을 수 없다
  }
  return true
}

type Session = { accessToken: string; expiresIn: number }

function saveSession({ accessToken, expiresIn }: Session) {
  sessionStorage.setItem(TOKEN_KEY, accessToken)
  // PC 시계가 서버와 달라도 맞도록, 받은 시점부터 남은 시간을 센다
  sessionStorage.setItem(EXPIRES_KEY, String(Date.now() + expiresIn * 1000))
}

export async function login(loginId: string, password: string) {
  saveSession(await send<Session>('POST', '/auth/login', { loginId, password }))
}

/** 로그인 시간을 처음부터 다시 시작한다. */
export async function extendSession() {
  saveSession(await send<Session>('POST', '/auth/extend', {}, authHeader()))
}

function get<T>(path: string) {
  return request<T>(path, { headers: authHeader() })
}

export const getMe = () => get<Member>('/members/me')
export const getMembers = () => get<MemberListItem[]>('/members')

// 값이 정해지지 않은 계약도 있어 계약번호와 고객 말고는 null 일 수 있다
export type LoanListItem = {
  loanId: number
  customerId: number
  customerName: string
  customerPhone: string | null
  loanAmount: number | null
  balance: number | null
  rate: number | null
  loanTerm: number | null
  repayMethod: string | null
  repayDay: string | null
  startDate: string | null
  endDate: string | null
  status: string | null
}

export const getLoans = () => get<LoanListItem[]>('/loans')

export type LoanContract = {
  loanId: number
  applicationId: number | null
  loanAmount: number | null
  balance: number | null
  rate: number | null
  overdueRate: number | null
  loanTerm: number | null
  repayMethod: string | null
  repayDay: string | null
  contractDate: string | null
  startDate: string | null
  endDate: string | null
  bankCode: string | null
  accountNo: string | null
  status: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: number | null
  updatedBy: number | null
}

export type CustomerDetail = {
  customerId: number
  name: string
  phone: string | null
  birthDate: string | null
  email: string | null
  zipCode: string | null
  address: string | null
  addressDetail: string | null
  status: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: number | null
  updatedBy: number | null
}

export type LoanDocument = {
  id: number
  typeCode: string | null
  name: string | null
  submittedDate: string | null
  status: string | null
  createdAt: string
}

export type LoanApplication = {
  id: number
  customerId: number
  loanId: number | null
  productCode: string | null
  channelCode: string | null
  appliedDate: string | null
  appliedAmount: number | null
  appliedTerm: number | null
  hopeRepayMethod: string | null
  hopeRepayDay: string | null
  graceTerm: number | null
  purposeCode: string | null
  purposeDetail: string | null
  bankCode: string | null
  accountNo: string | null
  occupationCode: string | null
  companyName: string | null
  companyAddress: string | null
  joinedDate: string | null
  annualIncome: number | null
  incomeProofCode: string | null
  houseTypeCode: string | null
  existingLoanCount: number | null
  existingLoanBalance: number | null
  annualExistingRepayment: number | null
  creditScore: number | null
  creditGradeCode: string | null
  creditInquiredDate: string | null
  dsr: number | null
  dti: number | null
  collateralYn: string | null
  collateralTypeCode: string | null
  collateralAmount: number | null
  ltv: number | null
  status: string | null
  reviewedDate: string | null
  approvedAmount: number | null
  approvedRate: number | null
  approvedTerm: number | null
  approvedDate: string | null
  approvalValidUntil: string | null
  rejectCode: string | null
  rejectReason: string | null
  canceledDate: string | null
  cancelReason: string | null
  privacyAgreedYn: string | null
  creditInquiryAgreedYn: string | null
  documentSubmittedYn: string | null
  identityMethodCode: string | null
  managerId: number | null
  reviewerId: number | null
  remark: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: number | null
  updatedBy: number | null
  documents: LoanDocument[]
}

export type Trade = {
  id: number
  sequence: number | null
  type: string | null
  tradeDate: string | null
  amount: number | null
  accountNo: string | null
  costAmount: number | null
  chargedAmount: number | null
  valueDate: string | null
  repaySequence: number | null
  interestFrom: string | null
  interestTo: string | null
  overdueInterest: number | null
  normalInterest: number | null
  principal: number | null
  balanceAfter: number | null
  unpaidInterestAfter: number | null
  unpaidOverdueInterestAfter: number | null
  unpaidCostAfter: number | null
  status: string | null
  originTradeId: number | null
  createdAt: string
  createdBy: number | null
}

export type LegalCase = {
  id: number
  division: string | null
  type: string | null
  subType: string | null
  name: string | null
  caseYear: string | null
  caseCode: string | null
  caseNo: string | null
  court: string | null
  partyName: string | null
  partyRoleCode: string | null
  claimedPrincipal: number | null
  claimedAmount: number | null
  suedDate: string | null
  withdrawnYn: string | null
  objectionDate: string | null
  executionTitle: string | null
  resultCode: string | null
  requestedDate: string | null
  resultDate: string | null
  confirmedDate: string | null
  prescriptionDate: string | null
  thirdPartyDebtor: string | null
  createdAt: string
  updatedAt: string | null
  createdBy: number | null
  updatedBy: number | null
}

export type LoanDetail = {
  contract: LoanContract
  customer: CustomerDetail
  /** 이 고객의 모든 대출신청. */
  applications: LoanApplication[]
  /** 최근 거래가 먼저 온다. */
  trades: Trade[]
  legalCases: LegalCase[]
  otherLoans: LoanListItem[]
  staffNames: Record<number, string>
}

export const getLoan = (loanId: number) => get<LoanDetail>(`/loans/${loanId}`)

/** parentId 가 null 이면 대메뉴. used 가 false 면 메뉴바에서 숨긴다. */
export type Menu = { menuId: number; parentId: number | null; title: string; path: string; used: boolean }
export type MenuInput = Omit<Menu, 'menuId'>

/** 내가 쓸 수 있는 메뉴. 숨긴 메뉴와 권한이 없는 메뉴는 빠진다. */
export const getMenus = () => get<Menu[]>('/menus')
export const getAllMenus = () => get<Menu[]>('/menus/all')
export const createMenu = (body: MenuInput) => send<Menu>('POST', '/menus', body, authHeader())
export const updateMenu = (menuId: number, body: MenuInput) => send<Menu>('PUT', `/menus/${menuId}`, body, authHeader())
export const changeMenuOrder = (parentId: number | null, menuIds: number[]) =>
  send<void>('PUT', '/menus/order', { parentId, menuIds }, authHeader())
export const deleteMenu = (menuId: number) => send<void>('DELETE', `/menus/${menuId}`, {}, authHeader())

export type CustomerListItem = {
  customerId: number
  name: string
  phone: string | null
  birthDate: string | null
  email: string | null
  address: string | null
  status: string | null
  createdAt: string
}

export const getCustomers = () => get<CustomerListItem[]>('/customers')

export type Organization = { orgId: number; parentId: number | null; name: string; memberIds: number[] }
export type OrganizationInput = Pick<Organization, 'parentId' | 'name'>

export const getOrganizations = () => get<Organization[]>('/organizations')
export const createOrganization = (body: OrganizationInput) => send<Organization>('POST', '/organizations', body, authHeader())
export const updateOrganization = (orgId: number, body: OrganizationInput) =>
  send<Organization>('PUT', `/organizations/${orgId}`, body, authHeader())
export const changeOrganizationMembers = (orgId: number, memberIds: number[]) =>
  send<Organization>('PUT', `/organizations/${orgId}/members`, { memberIds }, authHeader())
export const deleteOrganization = (orgId: number) => send<void>('DELETE', `/organizations/${orgId}`, {}, authHeader())

/** restricted 가 false 면 전체 직원, true 면 지정한 조직과 직원만 쓸 수 있다. */
export type MenuPermission = {
  menuId: number
  parentId: number | null
  title: string
  used: boolean
  restricted: boolean
  orgIds: number[]
  memberIds: number[]
}

export const getMenuPermissions = () => get<MenuPermission[]>('/menu-permissions')
export const updateMenuPermission = (menuId: number, body: Pick<MenuPermission, 'restricted' | 'orgIds' | 'memberIds'>) =>
  send<MenuPermission>('PUT', `/menu-permissions/${menuId}`, body, authHeader())

export const getMember = (memberId: number) => get<Member>(`/members/${memberId}`)
export const createMember = (body: NewMember) => send<Member>('POST', '/members', body, authHeader())
export const updateMember = (memberId: number, body: MemberInfo) =>
  send<Member>('PUT', `/members/${memberId}`, body, authHeader())
export const changePassword = (currentPassword: string, newPassword: string) =>
  send<void>('PUT', '/members/me/password', { currentPassword, newPassword }, authHeader())
export const resetPassword = (memberId: number) =>
  send<{ temporaryPassword: string }>('POST', `/members/${memberId}/password-reset`, {}, authHeader())
