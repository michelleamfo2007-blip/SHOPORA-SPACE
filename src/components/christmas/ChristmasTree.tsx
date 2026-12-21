type Size = "sm" | "md" | "lg" | "hero"

const box: Record<Size, string> = {
  sm: "h-5 w-5",
  md: "h-9 w-9",
  lg: "h-28 w-28",
  hero: "h-36 w-36 md:h-44 md:w-44",
}

/** Shared Christmas tree — sm/md match storefront product badges; hero for marketing. */
export function ChristmasTree({
  size = "md",
  decorated = false,
  className = "",
}: {
  size?: Size
  decorated?: boolean
  className?: string
}) {
  const showOrnaments = decorated || size === "lg" || size === "hero"

  return (
    <svg
      viewBox="0 0 64 80"
      className={`${box[size]} shrink-0 ${className}`}
      fill="none"
      aria-hidden
      role="presentation"
    >
      <circle cx="32" cy="6" r="4" fill="#f4d35e" />
      <path
        d="M32 10L38 22H48L40 30L43 42L32 35L21 42L24 30L16 22H26L32 10Z"
        fill="#2d6a4f"
      />
      <path
        d="M32 28L41 42H53L43 52L47 66L32 57L17 66L21 52L11 42H23L32 28Z"
        fill="#40916c"
      />
      <path d="M32 52L40 64H52L42 72H22L12 64H24L32 52Z" fill="#1b4332" />
      <rect x="28" y="72" width="8" height="8" rx="1" fill="#6d4c41" />
      {showOrnaments && (
        <>
          <circle cx="28" cy="36" r="2.2" fill="#e11d48" />
          <circle cx="36" cy="32" r="2" fill="#d4a017" />
          <circle cx="24" cy="48" r="2" fill="#2563eb" />
          <circle cx="38" cy="46" r="2.2" fill="#e11d48" />
          <circle cx="32" cy="44" r="1.8" fill="#f4d35e" />
          <circle cx="30" cy="58" r="2" fill="#d4a017" />
          <circle cx="35" cy="62" r="2" fill="#e11d48" />
        </>
      )}
    </svg>
  )
}