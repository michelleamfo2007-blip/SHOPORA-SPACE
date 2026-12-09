export const CUSTOMER_EMAIL_MAX = 254

const LOCAL_MAX = 64

/** Practical subset of RFC 5321/5322 for addresses we send to. */
const EMAIL_STRUCTURE_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i

/** Reserved / placeholder domains that should not receive real order mail. */
const BLOCKED_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.test",
  "invalid",
  "localhost",
])

export type EmailValidationResult =
  | { ok: true; email: string }
  | { ok: false; error: string }

export function normalizeEmailInput(raw: string): string {
  return raw
    .trim()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .toLowerCase()
}

function structureError(email: string): string | null {
  if (email.length > CUSTOMER_EMAIL_MAX) {
    return "That email is too long. Use a shorter address."
  }
  if (!email.includes("@")) {
    return "Enter a complete email address (include @ and the domain, e.g. name@gmail.com)."
  }
  if (email.includes(" ") || email.includes(",") || email.includes(";")) {
    return "Email can't contain spaces or multiple addresses — enter one email only."
  }
  if (email.includes("..")) {
    return "Email can't contain two dots in a row — check for typos."
  }

  const [local, domain] = email.split("@")
  if (!local || !domain || domain.includes("@")) {
    return "Enter a valid email address."
  }
  if (local.length > LOCAL_MAX) {
    return "The part before @ is too long — use a shorter email."
  }
  if (local.startsWith(".") || local.endsWith(".")) {
    return "Email can't start or end with a dot before @."
  }
  if (!domain.includes(".")) {
    return "Enter the full domain (e.g. gmail.com), not just the name before @."
  }

  const labels = domain.split(".")
  const tld = labels[labels.length - 1]
  if (!tld || tld.length < 2 || !/^[a-z]+$/.test(tld)) {
    return "Check the end of your email (e.g. .com, .org)."
  }
  if (labels.some((label) => label.length === 0 || label.length > 63)) {
    return "Check the domain in your email for typos."
  }
  if (domain.startsWith("-") || domain.endsWith("-") || labels.some((l) => l.startsWith("-") || l.endsWith("-"))) {
    return "Check the domain in your email for typos."
  }

  if (BLOCKED_DOMAINS.has(domain)) {
    return "Use your real email so we can send order updates — not a placeholder like example.com."
  }

  if (!EMAIL_STRUCTURE_RE.test(email)) {
    return "Enter a valid email address."
  }

  // Phone-shaped local parts often get typed by mistake and hard-bounce.
  if (/^\+?\d{9,}$/.test(local.replace(/\D/g, "")) && local.replace(/\D/g, "").length >= 9) {
    return "That looks like a phone number. Enter an email address, or leave email blank if optional."
  }

  return typoHint(domain)
}

function typoHint(domain: string): string | null {
  if (domain.endsWith(".con")) {
    return "Did you mean .com? (you entered .con)"
  }
  if (domain.includes("gmial.") || domain.includes("gmal.") || domain.includes("gamil.")) {
    return "Check the spelling of Gmail in your email."
  }
  if (domain.includes("yaho.") && !domain.includes("yahoo.")) {
    return "Check the spelling of Yahoo in your email."
  }
  if (domain.includes("hotmial.") || domain.includes("hotmal.")) {
    return "Check the spelling of Hotmail in your email."
  }
  return null
}

/** Validate an email customers type at checkout or on orders (required). */
export function validateCustomerEmail(raw: string): EmailValidationResult {
  const email = normalizeEmailInput(raw)
  if (!email) {
    return { ok: false, error: "Enter your email so we can send order updates." }
  }

  const hint = structureError(email)
  if (hint) {
    return { ok: false, error: hint }
  }

  return { ok: true, email }
}

/** Optional customer email (manual orders, etc.). */
export function validateOptionalCustomerEmail(raw: string | null | undefined): EmailValidationResult | { ok: true; email: null } {
  const trimmed = raw?.trim() ?? ""
  if (!trimmed) return { ok: true, email: null }
  return validateCustomerEmail(trimmed)
}

/** True when Resend is unlikely to accept / deliver to this address. */
export function isSendableEmail(raw: string | null | undefined): raw is string {
  if (!raw?.trim()) return false
  return validateCustomerEmail(raw).ok
}