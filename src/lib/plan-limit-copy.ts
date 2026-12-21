import { normalizePlan, type PlanName } from "@/lib/plan-features"

/** `null` = unlimited (Business). */
export const PRODUCT_LIMITS: Record<PlanName, number | null> = {
  Starter: 25,
  Professional: 50,
  Business: null,
}

export function productLimitForPlan(planName: string | null | undefined): number | null {
  return PRODUCT_LIMITS[normalizePlan(planName)]
}

export function productLimitUpgradeMessage(planName: PlanName, limit: number) {
  const next =
    planName === "Starter"
      ? "Professional (50 products)"
      : planName === "Professional"
        ? "Business (unlimited products)"
        : null
  if (!next) return `Your ${planName} plan allows up to ${limit} products.`
  return `You've reached ${limit} products on ${planName}. Upgrade to ${next} in Billing to add more.`
}