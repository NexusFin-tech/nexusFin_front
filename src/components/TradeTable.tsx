import { TableCell, TableRow } from '@/components/ui/table'
import type { Trade } from '../api'
import { codeName, TRADE_STATUS, TRADE_TYPE } from '../codes'
import { formatNumber } from '../format'
import ListTable from './ListTable'

const right = 'text-right'
const MONEY = [
  ['거래금액', 'amount'],
  ['청구금액', 'chargedAmount'],
  ['원금', 'principal'],
  ['정상이자', 'normalInterest'],
  ['연체이자', 'overdueInterest'],
  ['비용', 'costAmount'],
  ['거래후잔액', 'balanceAfter'],
  ['미납이자', 'unpaidInterestAfter'],
  ['미납연체이자', 'unpaidOverdueInterestAfter'],
  ['미수비용', 'unpaidCostAfter'],
] as const

const COLUMNS = [
  { title: '순번', className: right },
  { title: '유형' },
  { title: '거래일' },
  { title: '기산일' },
  { title: '회차', className: right },
  { title: '이자계산기간' },
  ...MONEY.map(([title]) => ({ title, className: right })),
  { title: '상태' },
  { title: '계좌' },
  { title: '원거래' },
  { title: '처리' },
]

type Props = { trades: Trade[]; staff: (id: number | null) => string | null }

export default function TradeTable({ trades, staff }: Props) {
  return (
    <ListTable dense columns={COLUMNS} empty={trades.length > 0 ? null : '거래 내역이 없습니다.'}>
      {trades.map((trade) => (
        <TableRow key={trade.id} className="hover:bg-accent">
          <TableCell className={right}>{trade.sequence ?? '-'}</TableCell>
          <TableCell className="font-semibold">{codeName(TRADE_TYPE, trade.type) ?? '-'}</TableCell>
          <TableCell>{trade.tradeDate ?? '-'}</TableCell>
          <TableCell>{trade.valueDate ?? '-'}</TableCell>
          <TableCell className={right}>{trade.repaySequence ?? '-'}</TableCell>
          <TableCell>{trade.interestFrom || trade.interestTo ? `${trade.interestFrom ?? ''} ~ ${trade.interestTo ?? ''}` : '-'}</TableCell>
          {MONEY.map(([, key]) => (
            <TableCell key={key} className={key === 'balanceAfter' ? 'text-right font-semibold' : right}>{formatNumber(trade[key])}</TableCell>
          ))}
          <TableCell>{codeName(TRADE_STATUS, trade.status) ?? '-'}</TableCell>
          <TableCell>{trade.accountNo ?? '-'}</TableCell>
          <TableCell>{trade.originTradeId ?? '-'}</TableCell>
          <TableCell>{staff(trade.createdBy) ?? '-'}</TableCell>
        </TableRow>
      ))}
    </ListTable>
  )
}
