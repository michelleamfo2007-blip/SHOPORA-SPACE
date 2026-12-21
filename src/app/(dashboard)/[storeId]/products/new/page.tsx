import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getStoreProductLimit, productLimitUpgradeMessage } from "@/lib/plan-limits"
import { ProductForm } from "./ProductForm"
import { AlertTriangle } from "lucide-react"

export default async function NewProductPage({ params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params
  const limit = await getStoreProductLimit(storeId)

  if (limit.atLimit && limit.limit !== null) {
    return (
      <div className="mx-auto grid max-w-lg gap-6 py-8">
        <div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
            <AlertTriangle className="h-6 w-6 text-amber-700" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Product limit reached</h2>
          <p className="mt-2 text-slate-600">{productLimitUpgradeMessage(limit.planName, limit.limit)}</p>
          <p className="mt-1 text-sm text-slate-500">
            You have {limit.count} / {limit.limit} real products. Demo items don&apos;t count toward this cap.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/${storeId}/billing`}>
              <Button className="rounded-xl bg-slate-900 font-bold">Upgrade plan</Button>
            </Link>
            <Link href={`/${storeId}/products`}>
              <Button variant="outline" className="rounded-xl">
                Back to products
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid max-w-4xl gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Add Product</h2>
          <p className="text-slate-500">Create a new product for your store.</p>
        </div>
        <Link href={`/${storeId}/products`}>
          <Button variant="outline">Cancel</Button>
        </Link>
      </div>

      <ProductForm storeId={storeId} />
    </div>
  )
}