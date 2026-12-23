type Props = { size: number }

export default function Logo({ size }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#14284b" />
      <path d="M21 45V19L43 45" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M43 45V19" fill="none" stroke="#6ea0ff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="21" cy="45" r="6" fill="#fff" />
      <circle cx="43" cy="19" r="6" fill="#6ea0ff" />
    </svg>
  )
}
