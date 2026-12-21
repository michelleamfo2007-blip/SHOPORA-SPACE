import Link from "next/link"
import { db } from "@/lib/db"
import { getStoreProductLimit } from "@/lib/plan-limits"
import { Button } from "@/components/ui/button"
import { productPublicUrl } from "@/lib/share-kit"
import { ProductLimitCard } from "@/components/dashboard/ProductLimitCard"
import { SampleProductsBanner } from "@/components/dashboard/SampleProductsBanner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Plus } from "lucide-react"

export default async function ProductsPage({ params }: { params: Promise<{ storeId: string }> }) {
  const { storeId } = await params
  const [store, productLimit, sampleCount] = await Promise.all([
    db.store.findUnique({
      where: { id: storeId },
      include: {
        products: {
          include: { variants: true },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    getStoreProductLimit(storeId),
    db.product.count({ where: { storeId, isSample: true } }),
  ])

  if (!store) return null

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-900">
            <Package className="h-8 w-8 text-amber-500" />
            Products
          </h2>
          <p className="mt-1 text-slate-500">Manage your store&apos;s products and inventory.</p>
          <div className="mt-4 max-w-xl">
            <ProductLimitCard storeId={storeId} {...productLimit} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {store.blackFridayAccess && (
            <Link href={`/${store.id}/black-friday`}>
              <Button variant="outline" className="rounded-xl px-5 py-2.5 font-bold">
                Black Friday prices
              </Button>
            </Link>
          )}
          <Link href={`/${store.id}/products/bulk`}>
            <Button variant="outline" className="rounded-xl px-5 py-2.5 font-bold">
              Bulk edit prices &amp; stock
            </Button>
          </Link>
          {productLimit.atLimit ? (
            <Link href={`/${store.id}/billing`}>
              <Button className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 font-bold text-white shadow-sm hover:bg-amber-700">
                Upgrade to add products
              </Button>
            </Link>
          ) : (
            <Link href={`/${store.id}/products/new`}>
              <Button className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-bold text-white shadow-sm transition-colors hover:bg-slate-800">
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            </Link>
          )}
        </div>
      </div>

      <SampleProductsBanner storeId={store.id} storeSlug={store.slug} sampleCount={sampleCount} />

      <Card className="overflow-hidden rounded-xl border-0 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-slate-50/30 px-6 py-5">
          <CardTitle className="text-lg font-bold text-slate-900">All Products</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Inventory</th>
                  <th className="px-6 py-4 text-right">Price</th>
                  <th className="px-6 py-4 text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {store.products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center font-medium text-slate-500">
                      No products found. Add your first product!
                    </td>
                  </tr>
                ) : (
                  store.products.map((product) => {
                    const totalStock = product.variants.reduce((acc, v) => acc + v.stockCount, 0)
                    const price = product.variants[0]?.price || 0

                    return (
                      <tr key={product.id} className="group cursor-pointer transition-colors hover:bg-slate-50/50">
                        <td className="px-6 py-4">
                          <Link href={`/${store.id}/products/${product.id}`} className="block">
                            <span className="font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                              {product.name}
                            </span>
                            {product.isSample && (
                              <span className="ml-2 inline-flex rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-800">
                                Demo
                              </span>
                            )}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <Link href={`/${store.id}/products/${product.id}`} className="block">
                            {product.isActive ? (
                              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-inset ring-slate-500/10">
                                Draft
                              </span>
                            )}
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <Link href={`/${store.id}/products/${product.id}`} className="block font-semibold text-slate-600">
                            {totalStock} in stock
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/${store.id}/products/${product.id}`} className="block font-extrabold text-slate-900">
                            {store.currency} {price.toFixed(2)}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(
                              `${product.name} · ${store.currency} ${price.toFixed(2)}\nOrder here: ${productPublicUrl(store.slug, product.id)}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            WhatsApp
                          </a>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}