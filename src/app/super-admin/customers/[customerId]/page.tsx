import Link from "next/link"
import { notFound } from "next/navigation"
import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Users } from "lucide-react"

const ACTIVE_ORDER_STATUSES = ["PENDING", "PENDING_VERIFICATION", "PROCESSING", "SHIPPED", "DELIVERED"] as const

function money(currency: string, amount: number) {
  return `${currency} ${amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default async function SuperAdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ customerId: string }>
}) {
  const { customerId } = await params

  const customer = await db.customer.findUnique({
    where: { id: customerId },
    include: {
      store: { select: { id: true, name: true, slug: true, currency: true } },
      orders: {
        where: { status: { in: [...ACTIVE_ORDER_STATUSES] } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          totalAmount: true,
          createdAt: true,
        },
      },
    },
  })

  if (!customer) notFound()

  const totalSpent = customer.orders.reduce((sum, o) => sum + o.totalAmount, 0)
  const currency = customer.store.currency

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link href="/super-admin/customers" className="mb-2 -ml-2 inline-flex items-center text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft className="mr-1 h-4 w-4" />
            All customers
          </Link>
          <h2 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-900">
            <Users className="h-8 w-8 text-indigo-500" />
            {customer.name}
          </h2>
          <p className="mt-1 text-slate-500">Customer at {customer.store.name}</p>
        </div>
        <Link
          href={`/${customer.store.id}/orders`}
          className="inline-flex h-9 items-center rounded-md border border-stone-200 bg-white px-4 text-sm font-medium hover:bg-stone-50"
        >
          Open store dashboard
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-xl border-0 shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-slate-50/30 px-6 py-5">
            <CardTitle className="text-lg font-bold text-slate-900">Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-6 py-5 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</p>
              <p className="font-medium text-slate-900">{customer.email || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</p>
              <p className="font-medium text-slate-900">{customer.phone || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Joined</p>
              <p className="font-medium text-slate-900">{customer.createdAt.toLocaleDateString("en-GB")}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-0 shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-slate-50/30 px-6 py-5">
            <CardTitle className="text-lg font-bold text-slate-900">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-6 py-5 text-sm">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Store</p>
              <p className="font-medium text-slate-900">{customer.store.name}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Orders</p>
              <p className="font-medium text-slate-900">{customer.orders.length}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total order value</p>
              <p className="text-lg font-bold text-slate-900">{money(currency, totalSpent)}</p>
              <p className="mt-1 text-xs text-slate-500">Includes pending and confirmed orders (not cancelled or refunded).</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden rounded-xl border-0 shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-slate-50/30 px-6 py-5">
          <CardTitle className="text-lg font-bold text-slate-900">Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {customer.orders.length === 0 ? (
            <p className="px-6 py-8 text-center text-slate-500">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-4">Order</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {customer.orders.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-semibold text-slate-900">{order.orderNumber}</td>
                      <td className="px-6 py-4 text-slate-600">{order.status.replace(/_/g, " ")}</td>
                      <td className="px-6 py-4 text-slate-600">{order.createdAt.toLocaleDateString("en-GB")}</td>
                      <td className="px-6 py-4 text-right font-medium text-slate-900">{money(currency, order.totalAmount)}</td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/${customer.store.id}/orders/${order.id}`}
                          className="inline-flex h-8 items-center rounded-md border border-stone-200 bg-white px-3 text-xs font-medium hover:bg-stone-50"
                        >
                          View order
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}