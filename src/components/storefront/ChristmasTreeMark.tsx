/** Small tree badge for product grids (reference: top-left on image). */
export function ChristmasTreeMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-stone-200/80 ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
        <path d="M12 2.5l1.2 2.4h2.6l-2.1 1.5.8 2.5L12 7.4 9.5 9l.8-2.5L8.2 4.9h2.6L12 2.5z" fill="#2d6a4f" />
        <path d="M12 7.5l2 4h3.5l-2.8 2 1 3.5L12 14.5 8.3 17l1-3.5-2.8-2h3.5l2-4z" fill="#40916c" />
        <path d="M12 14l2.2 4.4h-4.4L12 14z" fill="#2d6a4f" />
        <rect x="11" y="18.2" width="2" height="3.3" rx="0.3" fill="#6d4c41" />
        <circle cx="12" cy="2" r="1.1" fill="#f4d35e" />
      </svg>
    </span>
  )
}