import { useEffect, useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { getLoan, type LegalCase, type LoanDetail } from '../api'
import { APPLICATION_STATUS, BANK, codeName, yesNo } from '../codes'
import InfoGrid from '../components/InfoGrid'
import ListTable from '../components/ListTable'
import LoadState from '../components/LoadState'
import LoanApplicationInfo from '../components/LoanApplicationInfo'
import TradeTable from '../components/TradeTable'
import { CUSTOMER_STATUS } from '../customerFilter'
import { formatDateTime, formatMonths, formatNumber, formatPercent, formatPhone, formatWon } from '../format'
import { statusName } from '../listFilter'
import { LOAN_STATUS } from '../loanFilter'
import { openLoan } from '../loanPopup'
import { useLoad } from '../useLoad'

const RECENT_TRADES = 10

/** 오늘부터 만기일까지 남은 날. 지났으면 음수. */
function daysUntil(date: string) {
  const today = new Date()
  return Math.round((Date.parse(date) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86_400_000)
}

function maturity(date: string | null) {
  if (date === null) return '-'
  const days = daysUntil(date)
  return days > 0 ? `${days}일 남음` : days === 0 ? '오늘 만기' : `${-days}일 지남`
}

const sum = (values: (number | null)[]) => values.reduce<number>((total, value) => total + (value ?? 0), 0)

function Section({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={title} className="min-w-0">
      <div className="mb-2 flex min-h-7 items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold">{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  )
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="border-y px-3 py-4 text-sm text-muted-foreground">{children}</p>
)

/** 새 창으로 뜨는 채권 상세. 계약에 딸린 정보를 한 화면에 모아 보여 준다. */
export default function LoanDetailPage({ onExpired }: { onExpired: () => void }) {
  const loanId = Number(useParams().loanId)
  const { data, error, reload } = useLoad(() => getLoan(loanId), onExpired)

  useEffect(() => {
    const before = document.title
    document.title = `채권 ${loanId} 상세`
    return () => { document.title = before }
  }, [loanId])

  return data ? <Detail data={data} error={error} onReload={reload} /> : (
    <main className="p-6"><LoadState loading error={error} /></main>
  )
}

function Detail({ data, error, onReload }: { data: LoanDetail; error: string; onReload: () => Promise<void> }) {
  const [tab, setTab] = useState('all')
  const { contract, customer, applications, trades, legalCases, otherLoans, staffNames } = data
  const staff = (id: number | null) => (id === null ? null : (staffNames[id] ?? `직원 ${id}`))
  const stamp = (at: string | null, by: number | null) => [formatDateTime(at), staff(by)].filter(Boolean).join(' ')

  const application = applications.find((app) => app.loanId === contract.loanId || app.id === contract.applicationId)
  const otherApplications = applications.filter((app) => app !== application)
  const last = trades[0]
  const unpaid = last && sum([last.unpaidInterestAfter, last.unpaidOverdueInterestAfter, last.unpaidCostAfter])
  const repaidRate = contract.loanAmount && contract.balance !== null
    ? ((contract.loanAmount - contract.balance) / contract.loanAmount) * 100 : null
  const mismatched = last && last.balanceAfter !== null && contract.balance !== null && last.balanceAfter !== contract.balance

  const summary: [string, ReactNode, ReactNode?][] = [
    ['원금', formatWon(contract.loanAmount) ?? '-', formatMonths(contract.loanTerm)],
    ['잔액', formatWon(contract.balance) ?? '-', repaidRate === null ? null : `${repaidRate.toFixed(1)}% 상환`],
    ['금리', formatPercent(contract.rate) ?? '-', contract.overdueRate === null ? null : `연체 ${formatPercent(contract.overdueRate)}`],
    ['만기일', contract.endDate ?? '-', maturity(contract.endDate)],
    ['원금 상환 누계', formatWon(sum(trades.map((trade) => trade.principal)))],
    ['이자 상환 누계', formatWon(sum(trades.flatMap((trade) => [trade.normalInterest, trade.overdueInterest]))),
      `연체이자 ${formatWon(sum(trades.map((trade) => trade.overdueInterest)))}`],
    ['미납 이자 · 비용', last ? formatWon(unpaid) : '-', last && '최종 거래 기준'],
    ['최종 거래일', last?.tradeDate ?? '-', `거래 ${trades.length}건`],
  ]

  const tabs = [
    { id: 'all', title: '전체' },
    { id: 'trades', title: '거래원장', count: trades.length },
    { id: 'application', title: '신청 · 심사', count: applications.length },
    { id: 'legal', title: '법착', count: legalCases.length },
    { id: 'others', title: '다른 채권', count: otherLoans.length },
  ]
  const shows = (id: string) => tab === 'all' || tab === id

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-card">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 pt-3">
          <h1 className="text-lg font-bold tracking-tight">{customer.name}</h1>
          <span className="text-sm text-muted-foreground tabular-nums">계약번호 {contract.loanId}</span>
          <span className={cn('rounded-md bg-secondary px-2 py-0.5 text-[13px] font-bold text-primary',
            contract.status === '02' && 'bg-destructive/10 text-destructive')}>
            {statusName(LOAN_STATUS, contract.status)}
          </span>
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => void onReload()}>새로고침</Button>
            <Button type="button" variant="outline" size="sm" onClick={() => window.close()}>닫기</Button>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-2 px-5 py-3 sm:grid-cols-4 xl:grid-cols-8">
          {summary.map(([label, value, note]) => (
            <div key={label} className="min-w-0 tabular-nums">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="text-[15px] font-bold whitespace-nowrap">{value}</dd>
              {note && <dd className="text-xs text-muted-foreground">{note}</dd>}
            </div>
          ))}
        </dl>
        <div role="group" aria-label="보기" className="flex gap-5 overflow-x-auto px-5">
          {tabs.map(({ id, title, count }) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => { setTab(id); window.scrollTo(0, 0) }}
              className={cn('h-9 shrink-0 border-y-2 border-transparent text-sm text-muted-foreground -outline-offset-2 hover:text-foreground',
                tab === id && 'border-b-primary font-bold text-foreground')}>
              {title}{count !== undefined && ` ${count}`}
            </button>
          ))}
        </div>
      </header>

      <main className="grid gap-6 px-5 py-5">
        <LoadState loading={false} error={error} />
        {mismatched && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            계약 잔액 {formatWon(contract.balance)}과 거래원장의 최종 잔액 {formatWon(last.balanceAfter)}이 다릅니다. 확인이 필요합니다.
          </p>
        )}

        {tab === 'all' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Section title="계약정보">
              <InfoGrid items={[
                ['계약번호', contract.loanId],
                ['대출신청번호', contract.applicationId],
                ['계약일', contract.contractDate],
                ['대출실행일', contract.startDate],
                ['만기일', contract.endDate],
                ['대출기간', formatMonths(contract.loanTerm)],
                ['상환방식', contract.repayMethod],
                ['상환일', contract.repayDay && `매월 ${Number(contract.repayDay)}일`],
                ['금리', formatPercent(contract.rate)],
                ['연체금리', formatPercent(contract.overdueRate)],
                ['입금은행', codeName(BANK, contract.bankCode)],
                ['입금계좌', contract.accountNo],
                ['등록', stamp(contract.createdAt, contract.createdBy)],
                ['수정', stamp(contract.updatedAt, contract.updatedBy)],
              ]} />
            </Section>
            <Section title="고객정보">
              <InfoGrid items={[
                ['고객번호', customer.customerId],
                ['고객상태', statusName(CUSTOMER_STATUS, customer.status)],
                ['이름', customer.name],
                ['생년월일', customer.birthDate],
                ['휴대폰', customer.phone && formatPhone(customer.phone)],
                ['이메일', customer.email],
                ['주소', [customer.zipCode && `(${customer.zipCode})`, customer.address, customer.addressDetail].filter(Boolean).join(' '), true],
                ['보유 채권', `${otherLoans.length + 1}건`],
                ['보유 채권 잔액', formatWon(sum([contract.balance, ...otherLoans.map((loan) => loan.balance)]))],
                ['대출신청', `${applications.length}건`],
                ['진행 중 신청', `${applications.filter((app) => ['01', '02', '03', '04'].includes(app.status ?? '')).length}건`],
                ['등록', stamp(customer.createdAt, customer.createdBy)],
                ['수정', stamp(customer.updatedAt, customer.updatedBy)],
              ]} />
            </Section>
          </div>
        )}

        {shows('trades') && (
          <Section title={tab === 'all' && trades.length > RECENT_TRADES ? `거래원장 (최근 ${RECENT_TRADES}건)` : '거래원장'}
            extra={tab === 'all' && trades.length > RECENT_TRADES && (
              <Button type="button" variant="link" size="sm" onClick={() => setTab('trades')}>{trades.length}건 모두 보기</Button>
            )}>
            <TradeTable trades={tab === 'all' ? trades.slice(0, RECENT_TRADES) : trades} staff={staff} />
          </Section>
        )}

        {shows('application') && (
          <>
            <Section title="이 계약의 대출신청 · 심사">
              {application ? <LoanApplicationInfo application={application} staff={staff} /> : <Empty>연결된 대출신청이 없습니다.</Empty>}
            </Section>
            <Section title="제출 서류">
              <ListTable dense empty={application?.documents.length ? null : '제출된 서류가 없습니다.'}
                columns={[{ title: '문서번호' }, { title: '문서명' }, { title: '문서타입' }, { title: '제출일' }, { title: '상태' }, { title: '등록일시' }]}>
                {application?.documents.map((doc) => (
                  <TableRow key={doc.id} className="hover:bg-accent">
                    <TableCell className="text-muted-foreground">{doc.id}</TableCell>
                    <TableCell className="font-semibold">{doc.name ?? '-'}</TableCell>
                    <TableCell>{doc.typeCode ?? '-'}</TableCell>
                    <TableCell>{doc.submittedDate ?? '-'}</TableCell>
                    <TableCell>{doc.status ?? '-'}</TableCell>
                    <TableCell>{formatDateTime(doc.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </ListTable>
            </Section>
            <Section title="이 고객의 다른 대출신청">
              <ListTable dense empty={otherApplications.length ? null : '다른 대출신청이 없습니다.'}
                columns={[{ title: '신청번호' }, { title: '신청일' }, { title: '상태' }, { title: '상품코드' }, { title: '신청금액(원)', className: 'text-right' },
                  { title: '기간', className: 'text-right' }, { title: '승인금액(원)', className: 'text-right' }, { title: '승인금리', className: 'text-right' },
                  { title: '담당직원' }, { title: '계약번호' }, { title: '거절 · 취소 사유' }]}>
                {otherApplications.map((app) => (
                  <TableRow key={app.id} className="hover:bg-accent">
                    <TableCell className="text-muted-foreground">{app.id}</TableCell>
                    <TableCell>{app.appliedDate ?? '-'}</TableCell>
                    <TableCell className="font-semibold">{codeName(APPLICATION_STATUS, app.status) ?? '-'}</TableCell>
                    <TableCell>{app.productCode ?? '-'}</TableCell>
                    <TableCell className="text-right">{formatNumber(app.appliedAmount)}</TableCell>
                    <TableCell className="text-right">{formatMonths(app.appliedTerm) ?? '-'}</TableCell>
                    <TableCell className="text-right">{formatNumber(app.approvedAmount)}</TableCell>
                    <TableCell className="text-right">{formatPercent(app.approvedRate) ?? '-'}</TableCell>
                    <TableCell>{staff(app.managerId) ?? '-'}</TableCell>
                    <TableCell>{app.loanId ?? '-'}</TableCell>
                    <TableCell>{app.rejectReason ?? app.cancelReason ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </ListTable>
            </Section>
          </>
        )}

        {shows('legal') && (
          <Section title="법착">
            {legalCases.length === 0 && <Empty>법착 내역이 없습니다.</Empty>}
            <div className="grid gap-4">
              {legalCases.map((legal) => <LegalInfo key={legal.id} legal={legal} stamp={stamp} />)}
            </div>
          </Section>
        )}

        {shows('others') && (
          <Section title="이 고객의 다른 채권">
            <ListTable dense empty={otherLoans.length ? null : '다른 채권이 없습니다.'}
              columns={[{ title: '계약번호' }, { title: '상태' }, { title: '원금(원)', className: 'text-right' }, { title: '잔액(원)', className: 'text-right' },
                { title: '금리', className: 'text-right' }, { title: '상환방식' }, { title: '실행일' }, { title: '만기일' }]}>
              {otherLoans.map((loan) => (
                <TableRow key={loan.loanId} className="cursor-pointer hover:bg-accent" onClick={() => openLoan(loan.loanId)}>
                  <TableCell><button type="button" className="font-semibold hover:underline">{loan.loanId}</button></TableCell>
                  <TableCell>{statusName(LOAN_STATUS, loan.status)}</TableCell>
                  <TableCell className="text-right">{formatNumber(loan.loanAmount)}</TableCell>
                  <TableCell className="text-right font-semibold">{formatNumber(loan.balance)}</TableCell>
                  <TableCell className="text-right">{formatPercent(loan.rate) ?? '-'}</TableCell>
                  <TableCell>{loan.repayMethod ?? '-'}</TableCell>
                  <TableCell>{loan.startDate ?? '-'}</TableCell>
                  <TableCell>{loan.endDate ?? '-'}</TableCell>
                </TableRow>
              ))}
            </ListTable>
          </Section>
        )}
      </main>
    </>
  )
}

function LegalInfo({ legal, stamp }: { legal: LegalCase; stamp: (at: string | null, by: number | null) => string }) {
  const caseNumber = [legal.caseYear, legal.caseCode, legal.caseNo].filter(Boolean).join('')
  return (
    <div>
      <h3 className="mb-1.5 text-[13px] font-bold">{legal.name ?? '법착'} <span className="font-normal text-muted-foreground">{caseNumber}</span></h3>
      <InfoGrid className="lg:grid-cols-4" items={[
        ['법착번호', legal.id],
        ['사건번호', caseNumber],
        ['법원', legal.court],
        ['구분1 / 2 / 3', [legal.division, legal.type, legal.subType].some(Boolean) ? [legal.division, legal.type, legal.subType].map((code) => code ?? '-').join(' / ') : null],
        ['당사자명', legal.partyName],
        ['원고피고', legal.partyRoleCode],
        ['제3채무자', legal.thirdPartyDebtor],
        ['집행권원', legal.executionTitle],
        ['청구원금', formatWon(legal.claimedPrincipal)],
        ['청구금액', formatWon(legal.claimedAmount)],
        ['신청일', legal.requestedDate],
        ['제소신청일', legal.suedDate],
        ['이의신청일', legal.objectionDate],
        ['종국결과', legal.resultCode],
        ['종국결과일', legal.resultDate],
        ['확정일', legal.confirmedDate],
        ['소멸시효완성일', legal.prescriptionDate],
        ['취하 · 해제', yesNo(legal.withdrawnYn)],
        ['등록', stamp(legal.createdAt, legal.createdBy)],
        ['수정', stamp(legal.updatedAt, legal.updatedBy)],
      ]} />
    </div>
  )
}
