export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <rect x="3" y="7" width="24" height="18" rx="2" fill="#C79A62" />
      <path d="M3 12h24" stroke="#16202A" strokeWidth="2" />
      <rect x="12" y="7" width="6" height="5" fill="#16202A" />
    </svg>
  )
}
