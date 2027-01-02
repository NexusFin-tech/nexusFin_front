import { TableCell, TableRow } from '@/components/ui/table'
import { getLoans } from '../api'
import { Conditions, SearchBar, StatusTabs } from '../components/ListFilter'
import ListTable from '../components/ListTable'
import LoanFilterForm from '../components/LoanFilterForm'
import LoadState from '../components/LoadState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import { formatNumber, formatPhone } from '../format'
import { conditionsOf, EMPTY_FILTER, LOAN_STATUS, matches } from '../loanFilter'
import { statusName } from '../listFilter'
import { openLoan } from '../loanPopup'
import { useListFilter } from '../useListFilter'
import { useLoad } from '../useLoad'

const COLUMNS = [
  { title: '계약번호' },
  { title: '고객명' },
  { title: '휴대폰' },
  { title: '원금(원)', className: 'text-right' },
  { title: '잔액(원)', className: 'text-right' },
  { title: '금리', className: 'text-right' },
  { title: '기간', className: 'text-right' },
  { title: '상환방식' },
  { title: '상환일' },
  { title: '실행일' },
  { title: '만기일' },
  { title: '상태' },
]

export default function LoanListPage({ title, onExpired }: { title: string; onExpired: () => void }) {
  const { data: loans, error } = useLoad(getLoans, onExpired)
  const list = useListFilter(loans, { empty: EMPTY_FILTER, matches, conditionsOf })
  const { found } = list
  const totalAmount = found.reduce((sum, loan) => sum + (loan.loanAmount ?? 0), 0)
  const totalBalance = found.reduce((sum, loan) => sum + (loan.balance ?? 0), 0)

  return (
    <>
      <PageHeader title={title}>
        {loans && (
          <SearchBar label="채권 검색" placeholder="계약번호, 고객명, 휴대폰" keyword={list.filter.keyword}
            onKeywordChange={(keyword) => list.change({ keyword })} count={list.conditions.length} onReset={list.resetDetails}>
            <LoanFilterForm loans={loans} filter={list.filter} onChange={list.change} />
          </SearchBar>
        )}
      </PageHeader>
      <LoadState loading={loans === null} error={error} />
      {loans && (
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
            <StatusTabs label="계약상태" names={LOAN_STATUS} all={loans} filtered={list.filtered} value={list.status} onChange={list.setStatus} />
            <p role="status" className="flex flex-wrap gap-x-4 text-sm text-muted-foreground tabular-nums">
              <span>조회 <strong className="text-foreground">{found.length}</strong>건</span>
              <span>원금 합계 <strong className="text-foreground">{formatNumber(totalAmount)}</strong>원</span>
              <span>잔액 합계 <strong className="text-foreground">{formatNumber(totalBalance)}</strong>원</span>
            </p>
          </div>
          <Conditions items={list.conditions} onChange={list.change} />
          <ListTable columns={COLUMNS} empty={found.length > 0 ? null : list.searching ? '조건에 맞는 채권이 없습니다.' : '등록된 채권이 없습니다.'}>
            {list.pageItems.map((loan) => (
              <TableRow key={loan.loanId} className="group/row cursor-pointer hover:bg-accent" onClick={() => openLoan(loan.loanId)}>
                <TableCell className="text-muted-foreground">{loan.loanId}</TableCell>
                <TableCell>
                  {/* 키보드로도 열 수 있게 버튼으로 둔다. 클릭은 행이 처리한다 */}
                  <button type="button" aria-label={`${loan.customerName} 채권 ${loan.loanId} 상세`} className="font-semibold underline-offset-4 group-hover/row:underline">
                    {loan.customerName}
                  </button>
                </TableCell>
                <TableCell>{loan.customerPhone ? formatPhone(loan.customerPhone) : '-'}</TableCell>
                <TableCell className="text-right">{formatNumber(loan.loanAmount)}</TableCell>
                <TableCell className="text-right font-semibold">{formatNumber(loan.balance)}</TableCell>
                <TableCell className="text-right">{loan.rate === null ? '-' : `${loan.rate.toFixed(3)}%`}</TableCell>
                <TableCell className="text-right">{loan.loanTerm === null ? '-' : `${loan.loanTerm}개월`}</TableCell>
                <TableCell>{loan.repayMethod ?? '-'}</TableCell>
                <TableCell>{loan.repayDay === null ? '-' : `매월 ${Number(loan.repayDay)}일`}</TableCell>
                <TableCell>{loan.startDate ?? '-'}</TableCell>
                <TableCell>{loan.endDate ?? '-'}</TableCell>
                <TableCell className={loan.status === '02' ? 'font-semibold text-destructive' : undefined}>
                  {statusName(LOAN_STATUS, loan.status)}
                </TableCell>
              </TableRow>
            ))}
          </ListTable>
          <Pagination {...list.pagination} />
        </>
      )}
    </>
  )
}
