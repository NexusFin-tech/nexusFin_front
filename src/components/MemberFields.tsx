import type { Member } from '../api'
import { formatPhone } from '../format'

// 직원 등록과 수정 화면이 함께 쓰는 입력 칸. 규칙은 백엔드와 같고 최종 검증은 백엔드가 한다.
export default function MemberFields({ member }: { member?: Member }) {
  return (
    <>
      <label>
        이름 *
        <input name="name" defaultValue={member?.name} autoComplete="off" required maxLength={50} />
      </label>
      <label>
        휴대폰 *
        <input name="phone" type="tel" defaultValue={member && formatPhone(member.phone)} autoComplete="off" required
          placeholder="010-1234-5678" pattern="01[016789]-?[0-9]{3,4}-?[0-9]{4}" title="예: 010-1234-5678" />
      </label>
      <label>
        생년월일
        <input name="birthDate" type="date" defaultValue={member?.birthDate ?? ''} />
      </label>
      <label>
        이메일
        <input name="email" type="email" defaultValue={member?.email ?? ''} autoComplete="off" maxLength={100} />
      </label>
      <label>
        우편번호
        <input name="zipCode" defaultValue={member?.zipCode ?? ''} autoComplete="off" maxLength={10} />
      </label>
      <label>
        주소
        <input name="address" defaultValue={member?.address ?? ''} autoComplete="off" maxLength={200} />
      </label>
      <label>
        상세주소
        <input name="addressDetail" defaultValue={member?.addressDetail ?? ''} autoComplete="off" maxLength={200} />
      </label>
    </>
  )
}
