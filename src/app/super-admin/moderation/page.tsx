import Link from "next/link"
import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldAlert, ShieldCheck, Store } from "lucide-react"
import { ModerationStatusToggle } from "./ModerationClient"

export default async function ModerationPage() {
  const stores = await db.store.findMany({
    include: {
      _count: {
        select: { products: true, orders: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  const suspended = stores.filter((s) => s.status === "SUSPENDED").length
  const active = stores.length - suspended

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            Platform moderation
          </h2>
          <p className="text-slate-500 mt-1 max-w-2xl">
            Turn a store off if it breaks guidelines or needs review. <strong className="font-semibold text-slate-700">Suspend</strong>{" "}
            hides the public shop and blocks checkout — the seller dashboard still exists until you reactivate them.
          </p>
        </div>
        <Link
          href="/super-admin/products"
          className="inline-flex h-9 items-center justify-center rounded-md border border-stone-200 bg-white px-4 text-sm font-medium text-stone-900 hover:bg-stone-50"
        >
          Review products
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">All stores</CardTitle>
            <Store className="h-4 w-4 text-slate-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-slate-900">{stores.length}</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">Active</CardTitle>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-emerald-700">{active}</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-6 pt-6">
            <CardTitle className="text-sm font-medium text-slate-500">Suspended</CardTitle>
            <ShieldAlert className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-extrabold text-rose-700">{suspended}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm bg-white overflow-hidden rounded-xl">
        <CardHeader className="px-6 py-5 border-b border-slate-100 bg-slate-50/30">
          <CardTitle className="text-lg font-bold text-slate-900">Store access</CardTitle>
          <p className="text-sm text-slate-500 mt-1">
            For individual listings, use <Link href="/super-admin/products" className="underline text-slate-700">Products → Take down</Link>.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs font-bold text-slate-400 bg-slate-50/50 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Store</th>
                  <th className="px-6 py-4">Country</th>
                  <th className="px-6 py-4 text-right">Products</th>
                  <th className="px-6 py-4 text-right">Orders</th>
                  <th className="px-6 py-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stores.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 font-medium">
                      No stores yet.
                    </td>
                  </tr>
                ) : (
                  stores.map((store) => (
                    <tr key={store.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900">{store.name}</span>
                          <span className="text-xs font-medium text-slate-500 mt-0.5">{store.slug}.shopora.space</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">{store.country}</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-500">{store._count.products}</td>
                      <td className="px-6 py-4 text-right font-medium text-emerald-600">{store._count.orders.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end">
                          <ModerationStatusToggle storeId={store.id} status={store.status} />
                        </div>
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