import { toast } from 'sonner'

const WIDTH = 1440
const HEIGHT = 900

/** 채권 상세를 새 창으로 연다. 같은 채권을 다시 누르면 열려 있던 창을 새로 고쳐 앞으로 가져온다. */
export function openLoan(loanId: number) {
  const width = Math.min(WIDTH, screen.availWidth)
  const height = Math.min(HEIGHT, screen.availHeight)
  const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2)
  const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2)
  const popup = window.open(`/receivables/list/${loanId}`, `loan-${loanId}`, `popup,width=${width},height=${height},left=${left},top=${top}`)
  if (popup) popup.focus()
  else toast.error('팝업이 차단되었습니다. 주소창 오른쪽에서 이 사이트의 팝업을 허용해 주세요.')
}
