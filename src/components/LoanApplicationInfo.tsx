import type { LoanApplication } from '../api'
import { APPLICATION_STATUS, BANK, CHANNEL, codeName, COLLATERAL, yesNo } from '../codes'
import { formatDateTime, formatMonths, formatPercent, formatWon } from '../format'
import InfoGrid, { type InfoItem } from './InfoGrid'

type Props = { application: LoanApplication; staff: (id: number | null) => string | null }

/** 대출신청 한 건의 신청, 소득과 신용, 담보, 심사 내용. */
export default function LoanApplicationInfo({ application: app, staff }: Props) {
  const groups: [string, InfoItem[]][] = [
    ['신청 내용', [
      ['신청번호', app.id],
      ['신청상태', codeName(APPLICATION_STATUS, app.status)],
      ['신청일', app.appliedDate],
      ['신청채널', codeName(CHANNEL, app.channelCode)],
      ['상품코드', app.productCode],
      ['신청금액', formatWon(app.appliedAmount)],
      ['신청기간', formatMonths(app.appliedTerm)],
      ['거치기간', formatMonths(app.graceTerm)],
      ['희망 상환방식', app.hopeRepayMethod],
      ['희망 상환일', app.hopeRepayDay && `매월 ${Number(app.hopeRepayDay)}일`],
      ['대출용도코드', app.purposeCode],
      ['대출용도', app.purposeDetail],
      ['입금은행', codeName(BANK, app.bankCode)],
      ['입금계좌', app.accountNo],
      ['담당직원', staff(app.managerId)],
      ['본인확인방법', app.identityMethodCode],
    ]],
    ['직장 · 소득 · 신용', [
      ['직업구분', app.occupationCode],
      ['직장명', app.companyName],
      ['입사일', app.joinedDate],
      ['직장주소', app.companyAddress],
      ['연소득', formatWon(app.annualIncome)],
      ['소득증빙구분', app.incomeProofCode],
      ['주거형태', app.houseTypeCode],
      ['기존대출건수', app.existingLoanCount === null ? null : `${app.existingLoanCount}건`],
      ['기존대출잔액', formatWon(app.existingLoanBalance)],
      ['연간 기존상환액', formatWon(app.annualExistingRepayment)],
      ['신용점수', app.creditScore === null ? null : `${app.creditScore}점`],
      ['신용등급', app.creditGradeCode],
      ['신용조회일', app.creditInquiredDate],
      ['DSR(신청시점)', formatPercent(app.dsr)],
      ['DTI(신청시점)', formatPercent(app.dti)],
    ]],
    ['담보', [
      ['담보여부', yesNo(app.collateralYn, '있음', '없음')],
      ['담보구분', codeName(COLLATERAL, app.collateralTypeCode)],
      ['담보평가액', formatWon(app.collateralAmount)],
      ['LTV', formatPercent(app.ltv)],
    ]],
    ['심사 결과', [
      ['심사일', app.reviewedDate],
      ['심사직원', staff(app.reviewerId)],
      ['승인일', app.approvedDate],
      ['승인유효종료일', app.approvalValidUntil],
      ['승인금액', formatWon(app.approvedAmount)],
      ['승인금리', formatPercent(app.approvedRate)],
      ['승인기간', formatMonths(app.approvedTerm)],
      ['거절사유코드', app.rejectCode],
      ['거절사유', app.rejectReason],
      ['취소일', app.canceledDate],
      ['취소사유', app.cancelReason],
    ]],
    ['동의 · 기타', [
      ['개인정보동의', yesNo(app.privacyAgreedYn, '동의', '미동의')],
      ['신용조회동의', yesNo(app.creditInquiryAgreedYn, '동의', '미동의')],
      ['서류제출', yesNo(app.documentSubmittedYn, '제출', '미제출')],
      ['등록', [formatDateTime(app.createdAt), staff(app.createdBy)].filter(Boolean).join(' ')],
      ['수정', [formatDateTime(app.updatedAt), staff(app.updatedBy)].filter(Boolean).join(' ')],
      ['비고', app.remark, true],
    ]],
  ]

  return (
    <div className="grid gap-4">
      {groups.map(([title, items]) => (
        <div key={title}>
          <h3 className="mb-1.5 text-[13px] font-bold text-muted-foreground">{title}</h3>
          <InfoGrid items={items} className="lg:grid-cols-4" />
        </div>
      ))}
    </div>
  )
}
