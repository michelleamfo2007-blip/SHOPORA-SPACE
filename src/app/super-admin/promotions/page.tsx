import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Megaphone, Star, Mail, Store } from "lucide-react"
import { FeaturedProductToggle } from "./FeaturedProductToggle"

export default async function MarketingPage() {
  const [waitlistCount, sellerCount, featuredCount, products] = await Promise.all([
    db.waitlistEntry.count(),
    db.store.count({ where: { status: "ACTIVE" } }),
    db.product.count({ where: { isFeatured: true, status: { not: "ARCHIVED" } } }),
    db.product.findMany({
      where: { status: { not: "ARCHIVED" } },
      include: { store: { select: { name: true } } },
      take: 50,
      orderBy: { updatedAt: "desc" },
    }),
  ])

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <Megaphone className="w-8 h-8 text-blue-500" />
            Platform marketing
          </h2>
          <p className="text-slate-500 mt-1 max-w-2xl">
            Shopora-wide highlights and audience numbers — not discounts inside a seller&apos;s store (those live in each
            store&apos;s dashboard). Bulk emails still go through Resend scripts you run when needed.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-sm bg-white overflow-hidden rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">Waitlist signups</CardTitle>
            <Mail className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-slate-900">{waitlistCount.toLocaleString()}</div>
            <p className="text-xs font-medium text-slate-500 mt-1">People who joined the Shopora waitlist</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white overflow-hidden rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">Active stores</CardTitle>
            <Store className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-slate-900">{sellerCount.toLocaleString()}</div>
            <p className="text-xs font-medium text-slate-500 mt-1">Sellers live on the platform</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm bg-white overflow-hidden rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">Featured products</CardTitle>
            <Star className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-slate-900">{featuredCount}</div>
            <p className="text-xs font-medium text-slate-500 mt-1">Picked for Shopora showcase &amp; homepage hero</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm bg-white overflow-hidden rounded-xl">
        <CardHeader className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
          <CardTitle className="text-lg font-bold text-slate-900">Highlight products</CardTitle>
          <p className="text-sm text-slate-500 mt-1">
            Star a product to use it in Shopora marketing (showcase page, homepage rotation). Latest 50 products across all
            stores.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-bold text-slate-400 bg-slate-50/50 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Store</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Shopora feature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-medium">
                      No products on the platform yet.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900">{product.name}</td>
                      <td className="px-6 py-4 font-medium text-slate-600">{product.store.name}</td>
                      <td className="px-6 py-4">
                        {product.status === "ACTIVE" && product.visibility === "VISIBLE" ? (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                            Live
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-inset ring-slate-500/10">
                            {product.status === "DRAFT" ? "Draft" : "Hidden"}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <FeaturedProductToggle productId={product.id} featured={product.isFeatured} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}