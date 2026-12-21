import { db } from "@/lib/db"
import { normalizePlan, type PlanName } from "@/lib/plan-features"
import { PRODUCT_LIMITS, productLimitForPlan, productLimitUpgradeMessage } from "@/lib/plan-limit-copy"

export { productLimitForPlan, productLimitUpgradeMessage }

export async function getProductLimitMessage(storeId: string) {
  const subscription = await db.subscription.findUnique({
    where: { storeId },
    include: { plan: true },
  })

  const planName = normalizePlan(subscription?.plan.name)
  const limit = PRODUCT_LIMITS[planName]
  if (limit === null) return null

  const count = await countProductsTowardLimit(storeId)
  if (count < limit) return null

  return `Your ${planName} plan includes up to ${limit} products. Upgrade your plan to add more.`
}

export async function countProductsTowardLimit(storeId: string) {
  return db.product.count({ where: { storeId, isSample: false } })
}

export async function getStoreProductLimit(storeId: string) {
  const subscription = await db.subscription.findUnique({
    where: { storeId },
    include: { plan: true },
  })

  const planName = normalizePlan(subscription?.plan.name)
  const limit = PRODUCT_LIMITS[planName]
  const count = await countProductsTowardLimit(storeId)

  return {
    planName,
    limit,
    count,
    atLimit: limit !== null && count >= limit,
    unlimited: limit === null,
  }
}