/**
 * Vendor owner emails from Resend history (when Neon is down).
 * Uses billing / seller-facing sends only — not customer order confirmations.
 */
import "dotenv/config"

const key = process.env.RESEND_API_KEY
if (!key) {
  console.error("RESEND_API_KEY required")
  process.exit(1)
}

const VENDOR_FROM = /billing@shopora\.space|customersupport@shopora\.space/i
const VENDOR_SUBJECT =
  /trial|subscription|renews|billing|black friday is open|payment (was )?rejected|seller|dashboard|opulent|shopora plan/i
const SKIP_SUBJECT = /^your order ord-/i

const emails = new Set()
let cursor = undefined
let pages = 0

while (pages < 50) {
  const url = new URL("https://api.resend.com/emails")
  url.searchParams.set("limit", "100")
  if (cursor) url.searchParams.set("after", cursor)

  const res = await fetch(url, { headers: { Authorization: `Bearer ${key}` } })
  const body = await res.json()
  if (!res.ok) {
    console.error(body)
    process.exit(1)
  }

  for (const row of body.data ?? []) {
    const from = String(row.from ?? "")
    const subject = String(row.subject ?? "")
    if (SKIP_SUBJECT.test(subject)) continue
    const vendorish = VENDOR_FROM.test(from) || VENDOR_SUBJECT.test(subject)
    if (!vendorish) continue
  if (VENDOR_FROM.test(from) && /new lower prices|waitlist|approved/i.test(subject)) continue

    for (const to of row.to ?? []) {
      const e = String(to).toLowerCase().trim()
      if (!e || e === "shoporaspace@gmail.com") continue
      if (e.endsWith("@shopora.space")) continue
      emails.add(e)
    }
  }

  pages++
  if (!body.has_more || !body.data?.length) break
  cursor = body.data[body.data.length - 1].id
}

console.log([...emails].sort().join("\n"))
console.error(`\n${emails.size} unique vendor-ish address(es) from Resend history`)