import Link from "next/link"
import { Button } from "@/components/ui/button"
import { removeSampleProductsAction } from "@/server/actions/product"

export function SampleProductsBanner({
  storeId,
  storeSlug,
  sampleCount,
}: {
  storeId: string
  storeSlug: string
  sampleCount: number
}) {
  if (sampleCount === 0) return null

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-blue-100 bg-blue-50/80 px-5 py-4 text-sm text-blue-950 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-blue-950">
          {sampleCount} demo product{sampleCount === 1 ? "" : "s"} on your shop
        </p>
        <p className="mt-1 text-blue-900/80">
          We added placeholders so you can preview your store. They{" "}
          <span className="font-medium">don&apos;t count</span> toward your plan limit — edit them or add your own.
        </p>
        <Link
          href={`/storefront/${storeSlug}`}
          target="_blank"
          className="mt-2 inline-flex text-xs font-semibold text-blue-950 underline underline-offset-4"
        >
          Preview storefront
        </Link>
      </div>
      <form action={removeSampleProductsAction} className="shrink-0">
        <input type="hidden" name="storeId" value={storeId} />
        <Button type="submit" variant="outline" className="border-blue-200 bg-white text-blue-950 hover:bg-blue-50">
          Remove all demos
        </Button>
      </form>
    </div>
  )
}