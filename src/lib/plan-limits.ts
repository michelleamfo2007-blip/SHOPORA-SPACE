import { db } from "@/lib/db"
import { normalizePlan, type PlanName } from "@/lib/plan-features"

/** `null` = unlimited (Business). */
const PRODUCT_LIMITS: Record<PlanName, number | null> = {
  Starter: 25,
  Professional: 50,
  Business: null,
}

export function productLimitForPlan(planName: string | null | undefined): number | null {
  return PRODUCT_LIMITS[normalizePlan(planName)]
}

export async function getProductLimitMessage(storeId: string) {
  const subscription = await db.subscription.findUnique({
    where: { storeId },
    include: { plan: true },
  })

  const planName = normalizePlan(subscription?.plan.name)
  const limit = PRODUCT_LIMITS[planName]
  if (limit === null) return null

  const count = await db.product.count({ where: { storeId } })
  if (count < limit) return null

  return `Your ${planName} plan includes up to ${limit} products. Upgrade your plan to add more.`
}
