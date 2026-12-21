import type { ReactNode } from "react"

export function FestiveCollectionHeading({
  kicker = "The collection",
  title = "In stock",
  align = "split",
  trailing,
}: {
  kicker?: string
  title?: string
  align?: "split" | "center"
  trailing?: ReactNode
}) {
  const text = align === "center" ? "text-center" : ""

  return (
    <div className={`mb-10 flex items-end justify-between gap-6 ${align === "center" ? "flex-col" : ""}`}>
      <div className={text}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-stone-500">{kicker}</p>
        <h2 className="mt-2 font-display text-4xl uppercase leading-none tracking-[0.06em] text-stone-950 md:text-5xl">
          {title}
        </h2>
      </div>
      {trailing}
    </div>
  )
}