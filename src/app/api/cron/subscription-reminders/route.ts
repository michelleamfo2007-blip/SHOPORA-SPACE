import type { NextRequest } from "next/server"
import { db } from "@/lib/db"
import { sendEmail } from "@/lib/send-email"
import { formatBillingDate } from "@/lib/subscription"
import { billingReminderEmail, billingReminderKind } from "@/lib/subscription-billing-email"
import { trialPeriodDescriptor } from "@/lib/trial-period"

const DAY = 24 * 60 * 60 * 1000

export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 })
  }

  const now = Date.now()

  const subscriptions = await db.subscription.findMany({
    where: {
      status: { in: ["TRIAL", "ACTIVE", "PAST_DUE"] },
      currentPeriodEnd: { not: null },
    },
    include: {
      plan: { select: { name: true } },
      store: { include: { members: { where: { role: "OWNER" }, include: { user: true } } } },
    },
  })

  let sent = 0
  for (const subscription of subscriptions) {
    const end = subscription.currentPeriodEnd!
    const kind = billingReminderKind(
      subscription.status as "TRIAL" | "ACTIVE" | "PAST_DUE",
      end,
      now
    )
    if (!kind) continue

    const owner = subscription.store.members[0]?.user
    const trialDescriptor =
      subscription.status === "TRIAL"
        ? trialPeriodDescriptor(subscription.createdAt, end)
        : undefined

    const payload = billingReminderEmail(
      kind,
      {
        storeId: subscription.storeId,
        name: subscription.store.name,
        owner: owner ? { name: owner.name, email: owner.email! } : null,
      },
      subscription.plan.name,
      formatBillingDate(end),
      trialDescriptor
    )

    if (!payload) continue

    try {
      await sendEmail({
        from: "Shopora Billing <billing@shopora.space>",
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
      })
      sent++
    } catch (error) {
      console.error(`Failed to send ${kind} for ${subscription.storeId}:`, error)
    }
  }

  const { count: markedPastDue } = await db.subscription.updateMany({
    where: { status: { in: ["TRIAL", "ACTIVE"] }, currentPeriodEnd: { lt: new Date(now - DAY) } },
    data: { status: "PAST_DUE" },
  })

  return Response.json({ sent, markedPastDue })
}