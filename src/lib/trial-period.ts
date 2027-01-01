/** New stores created after this change get a 14-day trial. Existing trials keep their saved end date (~1 month). */
export const NEW_SELLER_TRIAL_DAYS = 14

const MS_PER_DAY = 24 * 60 * 60 * 1000

export function newSellerTrialEndDate(from = new Date()) {
  const end = new Date(from)
  end.setDate(end.getDate() + NEW_SELLER_TRIAL_DAYS)
  return end
}

/** Whole days from trial start to period end (for email copy: 1-month vs 14-day). */
export function trialLengthDays(periodStart: Date, periodEnd: Date) {
  return Math.max(1, Math.round((periodEnd.getTime() - periodStart.getTime()) / MS_PER_DAY))
}

/** "1-month" for grandfathered ~30-day trials; otherwise "14-day", etc. */
export function trialPeriodDescriptor(periodStart: Date, periodEnd: Date) {
  const days = trialLengthDays(periodStart, periodEnd)
  if (days >= 28) return "1-month"
  return `${days}-day`
}

export const NEW_TRIAL_MARKETING_LABEL = `${NEW_SELLER_TRIAL_DAYS}-day free trial`