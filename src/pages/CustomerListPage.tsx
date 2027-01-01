import { TableCell, TableRow } from '@/components/ui/table'
import { getCustomers } from '../api'
import CustomerFilterForm from '../components/CustomerFilterForm'
import { Conditions, SearchBar, StatusTabs } from '../components/ListFilter'
import ListTable from '../components/ListTable'
import LoadState from '../components/LoadState'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import { conditionsOf, CUSTOMER_STATUS, EMPTY_FILTER, matches } from '../customerFilter'
import { formatPhone } from '../format'
import { statusName } from '../listFilter'
import { useListFilter } from '../useListFilter'
import { useLoad } from '../useLoad'

const COLUMNS = [
  { title: '고객번호', className: 'w-24' },
  { title: '이름' },
  { title: '생년월일' },
  { title: '휴대폰' },
  { title: '이메일' },
  { title: '주소' },
  { title: '상태' },
  { title: '등록일' },
]

export default function CustomerListPage({ title, onExpired }: { title: string; onExpired: () => void }) {
  const { data: customers, error } = useLoad(getCustomers, onExpired)
  const list = useListFilter(customers, { empty: EMPTY_FILTER, matches, conditionsOf })

  return (
    <>
      <PageHeader title={title}>
        {customers && (
          <SearchBar label="고객 검색" placeholder="고객번호, 이름, 휴대폰, 이메일" keyword={list.filter.keyword}
            onKeywordChange={(keyword) => list.change({ keyword })} count={list.conditions.length} onReset={list.resetDetails}>
            <CustomerFilterForm filter={list.filter} onChange={list.change} />
          </SearchBar>
        )}
      </PageHeader>
      <LoadState loading={customers === null} error={error} />
      {customers && (
        <>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
            <StatusTabs label="고객상태" names={CUSTOMER_STATUS} all={customers} filtered={list.filtered} value={list.status} onChange={list.setStatus} />
            <p role="status" className="text-sm text-muted-foreground tabular-nums">
              조회 <strong className="text-foreground">{list.found.length}</strong>명
            </p>
          </div>
          <Conditions items={list.conditions} onChange={list.change} />
          <ListTable columns={COLUMNS} empty={list.found.length > 0 ? null : list.searching ? '조건에 맞는 고객이 없습니다.' : '등록된 고객이 없습니다.'}>
            {list.pageItems.map((customer) => (
              <TableRow key={customer.customerId} className="hover:bg-accent">
                <TableCell className="text-muted-foreground">{customer.customerId}</TableCell>
                <TableCell className="font-semibold">{customer.name}</TableCell>
                <TableCell>{customer.birthDate ?? '-'}</TableCell>
                <TableCell>{customer.phone ? formatPhone(customer.phone) : '-'}</TableCell>
                <TableCell>{customer.email ?? '-'}</TableCell>
                <TableCell className="max-w-72 truncate" title={customer.address ?? undefined}>{customer.address ?? '-'}</TableCell>
                <TableCell>{statusName(CUSTOMER_STATUS, customer.status)}</TableCell>
                <TableCell className="text-muted-foreground">{customer.createdAt.slice(0, 10)}</TableCell>
              </TableRow>
            ))}
          </ListTable>
          <Pagination {...list.pagination} />
        </>
      )}
    </>
  )
}
