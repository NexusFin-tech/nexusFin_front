import { FormError } from './FormParts'

/** 조회가 끝나기 전이나 실패했을 때 보여 준다. */
export default function LoadState({ loading, error }: { loading: boolean; error: string }) {
  if (error) return <div className="mb-3"><FormError message={error} /></div>
  return loading ? <p className="text-sm text-muted-foreground">불러오는 중입니다.</p> : null
}
