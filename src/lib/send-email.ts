import type { CreateEmailOptions } from "resend"
import { resend } from "@/lib/resend"
import { isSendableEmail, normalizeEmailInput, validateCustomerEmail } from "@/lib/email-address"

type Recipient = NonNullable<CreateEmailOptions["to"]>

function flattenRecipients(to: Recipient): string[] {
  const list = Array.isArray(to) ? to : [to]
  return list.filter((entry): entry is string => typeof entry === "string")
}

function validRecipients(raw: Recipient): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const candidate of flattenRecipients(raw)) {
    const checked = validateCustomerEmail(candidate)
    if (!checked.ok) {
      console.warn("[sendEmail] Skipping invalid recipient:", candidate, checked.error)
      continue
    }
    if (seen.has(checked.email)) continue
    seen.add(checked.email)
    out.push(checked.email)
  }
  return out
}

function normalizeReplyTo(replyTo: CreateEmailOptions["replyTo"]): string | string[] | undefined {
  if (!replyTo) return undefined
  if (typeof replyTo === "string") {
    return isSendableEmail(replyTo) ? normalizeEmailInput(replyTo) : undefined
  }
  if (Array.isArray(replyTo)) {
    const cleaned = replyTo.filter((r): r is string => typeof r === "string" && isSendableEmail(r)).map(normalizeEmailInput)
    return cleaned.length ? cleaned : undefined
  }
  return undefined
}

/**
 * Sends via Resend only to syntactically valid addresses (skips bad ones instead of bouncing).
 */
export async function sendEmail(options: CreateEmailOptions) {
  const to = validRecipients(options.to)
  if (to.length === 0) {
    console.warn("[sendEmail] No valid recipients; not sending:", options.subject)
    return {
      data: null,
      error: { name: "validation_error", message: "No valid email recipients" },
    } as const
  }

  const replyTo = normalizeReplyTo(options.replyTo)

  return resend.emails.send({
    ...options,
    to: to.length === 1 ? to[0]! : to,
    ...(replyTo ? { replyTo } : {}),
  })
}