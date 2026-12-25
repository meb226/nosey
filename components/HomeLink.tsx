import Link from 'next/link'

/** An installed iOS app has no browser back button, so every screen needs a way out. */
export function HomeLink({ href = '/', label = 'Home' }: { href?: string; label?: string }) {
  return (
    <Link
      href={href}
      className="-ml-1.5 flex min-h-[44px] items-center gap-1 self-start pr-3 text-[15px] font-bold text-sub active:text-ink"
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <polyline points="15 6 9 12 15 18" />
      </svg>
      {label}
    </Link>
  )
}
