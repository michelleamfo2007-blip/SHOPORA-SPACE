import { SHOPORA_FESTIVE_ANNOUNCEMENT } from "@/lib/christmas-season"

export function FestiveLandingRibbon({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <div className="fixed left-0 right-0 top-0 z-[56] border-b border-[#0f2f22] bg-[#1b4332] px-4 py-2 text-center text-[10px] font-medium tracking-[0.16em] text-[#f0fdf4]">
      <p className="mx-auto line-clamp-2 max-w-4xl sm:line-clamp-1">{SHOPORA_FESTIVE_ANNOUNCEMENT}</p>
    </div>
  )
}

/** Fixed header offset when the festive ribbon is showing. */
export const FESTIVE_NAV_TOP = "top-[34px]"