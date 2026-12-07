import Link from "next/link"

export default function Brand({
  href = "/",
  onDark = false,
}: {
  href?: string
  onDark?: boolean
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight"
    >
      <svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true">
        <rect
          width="28"
          height="28"
          rx="8"
          className={onDark ? "fill-brass" : "fill-brand"}
        />
        <circle cx="14" cy="11.5" r="3.6" className={onDark ? "fill-panel" : "fill-brass"} />
        <path d="M12.4 14.6h3.2l1.2 7h-5.6z" className={onDark ? "fill-panel" : "fill-brass"} />
      </svg>
      my-auth-app
    </Link>
  )
}
