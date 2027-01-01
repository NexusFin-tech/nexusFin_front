import BrandMotif from '../components/BrandMotif'
import PageHeader from '../components/PageHeader'

type Props = { title: string }

export default function WorkInProgressPage({ title }: Props) {
  return (
    <>
      <PageHeader title={title} />
      <div className="relative min-h-80 flex-1 overflow-hidden border-t-2 border-foreground bg-muted">
        <BrandMotif className="absolute top-1/2 right-[6%] hidden h-[65%] -translate-y-1/2 text-foreground opacity-15 sm:block" />
        <div className="absolute bottom-8 left-8">
          <p className="text-xl font-bold tracking-tight">준비 중인 화면입니다</p>
          <p className="mt-2 text-sm text-muted-foreground">개발이 끝나면 이 자리에서 사용할 수 있습니다.</p>
        </div>
      </div>
    </>
  )
}
