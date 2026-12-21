import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import type { PlanName } from "@/lib/plan-features"
import { productLimitUpgradeMessage } from "@/lib/plan-limit-copy"

export function ProductLimitCard({
  storeId,
  planName,
  count,
  limit,
  atLimit,
}: {
  storeId: string
  planName: PlanName
  count: number
  limit: number | null
  atLimit: boolean
}) {
  if (limit === null) {
    return (
      <p className="text-sm text-slate-600">
        <span className="font-semibold text-slate-900">{count}</span> products · Business plan (unlimited)
      </p>
    )
  }

  return (
    <div
      className={`rounded-xl border px-4 py-3 text-sm ${
        atLimit ? "border-amber-200 bg-amber-50 text-amber-950" : "border-slate-200 bg-slate-50 text-slate-700"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="font-semibold text-slate-900">
            {count} / {limit}
          </span>{" "}
          products on {planName}
          <span className="ml-2 text-xs text-slate-500">(sample demos don&apos;t count)</span>
        </p>
        {atLimit && (
          <Link
            href={`/${storeId}/billing`}
            className="inline-flex items-center gap-1.5 rounded-full bg-stone-950 px-4 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            Upgrade plan
          </Link>
        )}
      </div>
      {atLimit && (
        <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          {productLimitUpgradeMessage(planName, limit)}
        </p>
      )}
    </div>
  )
}