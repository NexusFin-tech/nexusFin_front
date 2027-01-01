import { cn } from '@/lib/utils'

/** 로고의 N 을 크게 잘라 쓰는 배경 그래픽. 색은 text-*, 진하기는 opacity-* 로 정한다. */
export default function BrandMotif({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={cn('overflow-visible', className)} aria-hidden="true">
      <path d="M14 200V10L50 54V-140" stroke="currentColor" strokeWidth="0.35" />
      <path d="M14 54V10L50 54V10" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="14" cy="54" r="2.4" fill="currentColor" />
      <circle cx="50" cy="10" r="2.4" fill="currentColor" />
    </svg>
  )
}
