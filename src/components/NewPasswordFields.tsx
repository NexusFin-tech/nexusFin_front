// 새 비밀번호와 확인 칸. 직원 등록과 비밀번호 변경이 함께 쓴다.
export default function NewPasswordFields({ label }: { label: string }) {
  return (
    <>
      <label>
        {label} *
        <input name="password" type="password" autoComplete="new-password" required
          pattern="(?=.*[A-Za-z])(?=.*[0-9])[\x21-\x7E]{8,64}" title="영문과 숫자를 포함한 8~64자 (공백·한글 불가)" />
      </label>
      <label>
        {label} 확인 *
        <input name="passwordConfirm" type="password" autoComplete="new-password" required />
      </label>
    </>
  )
}
