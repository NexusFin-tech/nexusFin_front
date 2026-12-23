type Props = { title: string }

export default function WorkInProgressPage({ title }: Props) {
  return (
    <>
      <h1>{title}</h1>
      <p>작업진행중입니다.</p>
    </>
  )
}