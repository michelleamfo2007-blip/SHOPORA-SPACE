type Owner = { name: string | null; email: string }
type StoreLine = { storeId: string; name: string; owner: Owner | null | undefined }

function billingUrl(storeId: string) {
  return `https://www.shopora.space/${storeId}/billing`
}

function greet(owner: Owner) {
  return owner.name || owner.email.split("@")[0] || "there"
}

export type BillingReminderKind = "trial_7d" | "trial_3d" | "trial_1d" | "trial_ended" | "renew_7d" | "renew_3d" | "renew_1d" | "renew_ended" | "past_due"

export function billingReminderEmail(
  kind: BillingReminderKind,
  store: StoreLine,
  periodLabel: string,
  endDateLabel: string,
  trialDescriptor?: string
) {
  const owner = store.owner
  if (!owner?.email) return null

  const url = billingUrl(store.storeId)
  const trial = kind.startsWith("trial_")
  const period = trial ? "free trial" : "subscription"
  const hi = greet(owner)
  const trialLength = trialDescriptor ? `${trialDescriptor} ` : ""

  const subjects: Record<BillingReminderKind, string> = {
    trial_7d: `Your Shopora trial for ${store.name} ends in 7 days`,
    trial_3d: `Your Shopora trial for ${store.name} ends in 3 days`,
    trial_1d: `Tomorrow: your ${store.name} trial ends`,
    trial_ended: `Your ${store.name} trial has ended`,
    renew_7d: `${store.name}: subscription renews in 7 days`,
    renew_3d: `${store.name}: subscription renews in 3 days`,
    renew_1d: `${store.name}: subscription renews tomorrow`,
    renew_ended: `Your ${store.name} subscription has ended`,
    past_due: `Reminder: reopen ${store.name} on Shopora`,
  }

  const bodies: Record<BillingReminderKind, string> = {
    trial_7d: `
      <p>Hi ${hi},</p>
      <p>Your ${trialLength}<strong>free trial</strong> for <strong>${store.name}</strong> ends on <strong>${endDateLabel}</strong> (7 days from now).</p>
      <p>When you're ready, submit your MoMo or bank payment in Billing so customers can keep ordering after the trial.</p>
      <p><a href="${url}">Open billing</a></p>
    `,
    trial_3d: `
      <p>Hi ${hi},</p>
      <p>Your <strong>free trial</strong> for <strong>${store.name}</strong> ends on <strong>${endDateLabel}</strong> — 3 days left.</p>
      <p><a href="${url}">Pay in Billing</a> before then to avoid your storefront closing.</p>
    `,
    trial_1d: `
      <p>Hi ${hi},</p>
      <p>Your <strong>free trial</strong> for <strong>${store.name}</strong> ends <strong>tomorrow</strong> (${endDateLabel}).</p>
      <p><a href="${url}">Submit payment now</a> to keep your shop open.</p>
    `,
    trial_ended: `
      <p>Hi ${hi},</p>
      <p>Your ${period} for <strong>${store.name}</strong> ended on ${endDateLabel}. Your storefront is closed to customers until payment is confirmed.</p>
      <p><a href="${url}">Pay in Billing</a> to reopen straight away.</p>
    `,
    renew_7d: `
      <p>Hi ${hi},</p>
      <p>Your <strong>${periodLabel}</strong> for <strong>${store.name}</strong> is due on <strong>${endDateLabel}</strong> (about 7 days).</p>
      <p><a href="${url}">Open billing</a> to submit your renewal payment.</p>
    `,
    renew_3d: `
      <p>Hi ${hi},</p>
      <p>Your <strong>${store.name}</strong> ${period} renews on <strong>${endDateLabel}</strong> (3 days).</p>
      <p><a href="${url}">Pay in Billing</a> to stay live.</p>
    `,
    renew_1d: `
      <p>Hi ${hi},</p>
      <p>Your <strong>${store.name}</strong> ${period} renews <strong>tomorrow</strong>.</p>
      <p><a href="${url}">Submit payment</a> to avoid interruption.</p>
    `,
    renew_ended: `
      <p>Hi ${hi},</p>
      <p>Your ${period} for <strong>${store.name}</strong> ended on ${endDateLabel}. The shop is closed until we receive payment.</p>
      <p><a href="${url}">Pay in Billing</a></p>
    `,
    past_due: `
      <p>Hi ${hi},</p>
      <p><strong>${store.name}</strong> is still marked as unpaid after the ${period} ended on ${endDateLabel}.</p>
      <p>Customers cannot check out until you renew. <a href="${url}">Pay in Billing</a> or reply to this email if you need help.</p>
    `,
  }

  return {
    to: owner.email,
    subject: subjects[kind],
    html: bodies[kind],
  }
}

export function daysUntil(end: Date, from = Date.now()) {
  return (end.getTime() - from) / (24 * 60 * 60 * 1000)
}

/** Which reminder (if any) applies today — each window is ~1 day wide so daily cron won't spam. */
export function billingReminderKind(
  status: "TRIAL" | "ACTIVE" | "PAST_DUE",
  end: Date,
  now = Date.now()
): BillingReminderKind | null {
  const d = daysUntil(end, now)

  if (status === "PAST_DUE") {
    if (d <= -3 && d > -4) return "past_due"
    return null
  }

  if (status === "TRIAL") {
    if (d > 6 && d <= 7) return "trial_7d"
    if (d > 2 && d <= 3) return "trial_3d"
    if (d > 0 && d <= 1) return "trial_1d"
    if (d <= 0 && d > -1) return "trial_ended"
    return null
  }

  if (status === "ACTIVE") {
    if (d > 6 && d <= 7) return "renew_7d"
    if (d > 2 && d <= 3) return "renew_3d"
    if (d > 0 && d <= 1) return "renew_1d"
    if (d <= 0 && d > -1) return "renew_ended"
    return null
  }

  return null
}