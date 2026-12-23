type Props = { userId: string }

export default function MyInfoPage({ userId }: Props) {
  return (
    <>
      <h1>내 정보</h1>
      <dl className="info">
        <dt>아이디</dt>
        <dd>{userId}</dd>
      </dl>
    </>
  )
}