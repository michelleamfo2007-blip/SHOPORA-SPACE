import { db } from "@/lib/db"
import { validateCustomerEmail } from "@/lib/email-address"
import { CheckoutVerifyEmail } from "@/emails/CheckoutVerifyEmail"
import {
  generateSixDigitOtp,
  hashDeliveryOtp,
  isValidOtpFormat,
  verifyDeliveryOtp,
} from "@/lib/delivery-otp"
import { sendEmail } from "@/lib/send-email"

const TTL_MINUTES = 15
const MAX_ATTEMPTS = 5
const RESEND_COOLDOWN_MS = 60_000

function expiresAt(from = new Date()) {
  return new Date(from.getTime() + TTL_MINUTES * 60 * 1000)
}

export async function sendCheckoutEmailCode(storeId: string, emailRaw: string, storeName: string) {
  const checked = validateCustomerEmail(emailRaw)
  if (!checked.ok) return { error: checked.error }

  const store = await db.store.findUnique({ where: { id: storeId }, select: { id: true, name: true, status: true } })
  if (!store || store.status !== "ACTIVE") return { error: "This store is not available for checkout." }

  const email = checked.email
  const existing = await db.checkoutEmailVerification.findUnique({
    where: { storeId_email: { storeId, email } },
  })
  if (existing && Date.now() - existing.updatedAt.getTime() < RESEND_COOLDOWN_MS) {
    return { error: "A code was just sent. Check your inbox and spam folder, or wait a minute to resend." }
  }

  const code = generateSixDigitOtp()
  const codeHash = await hashDeliveryOtp(code)
  const exp = expiresAt()

  await db.checkoutEmailVerification.upsert({
    where: { storeId_email: { storeId, email } },
    create: { storeId, email, codeHash, expiresAt: exp, attempts: 0 },
    update: { codeHash, expiresAt: exp, attempts: 0 },
  })

  const fromName = storeName.replace(/[<>"\\,;:@]/g, "").trim() || store.name
  const { error } = await sendEmail({
    from: `${fromName} via Shopora <orders@shopora.space>`,
    to: email,
    subject: `${code} is your checkout code · ${store.name}`,
    react: CheckoutVerifyEmail({
      storeName: store.name,
      code,
      minutesValid: TTL_MINUTES,
    }),
  })

  if (error) {
    console.error("checkout email code send failed", error)
    return { error: "We couldn't send the code. Check the email address and try again." }
  }

  return { success: true as const }
}

export async function verifyCheckoutEmailCode(storeId: string, email: string, codeRaw: string) {
  const code = String(codeRaw || "").trim()
  if (!isValidOtpFormat(code)) {
    return { error: "Enter the 6-digit code from your email." }
  }

  const row = await db.checkoutEmailVerification.findUnique({
    where: { storeId_email: { storeId, email } },
  })

  if (!row) {
    return { error: "Tap “Send code” first — we'll email you a 6-digit code to confirm this address." }
  }

  if (row.expiresAt.getTime() < Date.now()) {
    return { error: "That code has expired. Send a new code and try again." }
  }

  if (row.attempts >= MAX_ATTEMPTS) {
    return { error: "Too many wrong attempts. Send a new code to continue." }
  }

  const ok = await verifyDeliveryOtp(code, row.codeHash)
  if (!ok) {
    await db.checkoutEmailVerification.update({
      where: { id: row.id },
      data: { attempts: { increment: 1 } },
    })
    return { error: "That code doesn't match. Check your email or send a new code." }
  }

  return { success: true as const }
}

export async function clearCheckoutEmailVerification(storeId: string, email: string) {
  await db.checkoutEmailVerification.deleteMany({ where: { storeId, email } })
}