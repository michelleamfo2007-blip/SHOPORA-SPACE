import { SHOPORA_FESTIVE_ANNOUNCEMENT } from "@/lib/christmas-season"
import { ChristmasTree } from "@/components/christmas/ChristmasTree"

export function FestiveLandingRibbon({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <div className="fixed left-0 right-0 top-0 z-[56] border-b border-[#0f2f22] bg-[#1b4332] px-4 py-2 text-[10px] font-medium tracking-[0.16em] text-[#f0fdf4]">
      <p className="mx-auto flex max-w-4xl items-center justify-center gap-2 line-clamp-2 sm:line-clamp-1">
        <ChristmasTree size="sm" decorated className="!h-4 !w-4 shrink-0 opacity-95" aria-hidden />
        <span>{SHOPORA_FESTIVE_ANNOUNCEMENT}</span>
      </p>
    </div>
  )
}

/** Fixed header offset when the festive ribbon is showing. */
export const FESTIVE_NAV_TOP = "top-[34px]"