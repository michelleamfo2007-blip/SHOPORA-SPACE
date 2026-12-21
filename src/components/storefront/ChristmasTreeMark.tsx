import { ChristmasTree } from "@/components/christmas/ChristmasTree"

/** Small tree badge for product grids (reference: top-left on image). */
export function ChristmasTreeMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm ring-1 ring-stone-200/80 ${className}`}
      aria-hidden
    >
      <ChristmasTree size="sm" decorated />
    </span>
  )
}