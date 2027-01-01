/**
 * One-time vendor outage email. Reads owners from MIGRATE_SOURCE_DATABASE_URL (Neon).
 * Trial + ACTIVE + PAST_DUE subscriptions. Dry-run: DRY_RUN=1
 */
import "dotenv/config"
import pg from "pg"
import { Resend } from "resend"

const sourceUrl = process.env.MIGRATE_SOURCE_DATABASE_URL
const resendKey = process.env.RESEND_API_KEY
const from =
  process.env.OUTAGE_EMAIL_FROM || "Shopora <customersupport@shopora.space>"
const dryRun = process.env.DRY_RUN === "1"

if (!sourceUrl) {
  console.error("Set MIGRATE_SOURCE_DATABASE_URL (Neon pooled URL)")
  process.exit(1)
}
if (!resendKey && !dryRun) {
  console.error("Set RESEND_API_KEY or DRY_RUN=1")
  process.exit(1)
}

const subject = "Shopora — brief outage, we're fixing it"
const html = `<p>Hi,</p>
<p>This is the Shopora team.</p>
<p>Our platform is <strong>temporarily unavailable</strong> right now (your shop link and seller dashboard may not load as usual). We're aware of the issue and <strong>working to restore everything as quickly as we can</strong>.</p>
<p>Sorry for the inconvenience, especially if you had sales or orders planned. If anything is urgent, reply to this email and we'll get back to you.</p>
<p>Thank you for your patience and for selling with Shopora.</p>
<p>Warm regards,<br>Shopora team<br>shopora.space</p>`

const sql = `
SELECT DISTINCT ON (u.email) u.email, u.name, sub.status
FROM "User" u
JOIN "StoreMember" m ON m."userId" = u.id AND m.role = 'OWNER'
JOIN "Store" s ON s.id = m."storeId"
JOIN "Subscription" sub ON sub."storeId" = s.id
WHERE sub.status IN ('TRIAL', 'ACTIVE', 'PAST_DUE')
  AND u.email IS NOT NULL
  AND trim(u.email) <> ''
ORDER BY u.email, s."createdAt" DESC
`

async function emailsFromResendHistory() {
  const VENDOR_FROM = /billing@shopora\.space|customersupport@shopora\.space/i
  const VENDOR_SUBJECT =
    /trial|subscription|renews|billing|black friday is open|payment (was )?rejected|seller|dashboard/i
  const SKIP_SUBJECT = /^your order ord-/i
  const set = new Set()
  let cursor
  for (let pages = 0; pages < 50; pages++) {
    const url = new URL("https://api.resend.com/emails")
    url.searchParams.set("limit", "100")
    if (cursor) url.searchParams.set("after", cursor)
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    })
    const body = await res.json()
    if (!res.ok) throw new Error(JSON.stringify(body))
    for (const row of body.data ?? []) {
      const from = String(row.from ?? "")
      const subject = String(row.subject ?? "")
      if (SKIP_SUBJECT.test(subject)) continue
      if (VENDOR_FROM.test(from) && /new lower prices|waitlist|approved/i.test(subject)) continue
      const vendorish = VENDOR_FROM.test(from) || VENDOR_SUBJECT.test(subject)
      if (!vendorish) continue
      for (const to of row.to ?? []) {
        const e = String(to).toLowerCase().trim()
        if (!e || e === "shoporaspace@gmail.com") continue
        if (e.endsWith("@shopora.space")) continue
        set.add(e)
      }
    }
    if (!body.has_more || !body.data?.length) break
    cursor = body.data[body.data.length - 1].id
  }
  return [...set].map((email) => ({ email }))
}

let rows = []
try {
  const client = new pg.Client({
    connectionString: sourceUrl,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  ;({ rows } = await client.query(sql))
  await client.end()
  console.log(`Neon: ${rows.length} owner(s)`)
} catch (err) {
  if (err.code !== "53000" && !/exceeded the quota/i.test(String(err.message))) throw err
  console.warn("Neon unavailable (quota) — using Resend send history for vendor emails.")
  rows = await emailsFromResendHistory()
  console.log(`Resend history: ${rows.length} address(es)`)
}

console.log(rows.map((r) => r.email).join(", "))

if (dryRun) {
  console.log("DRY_RUN=1 — no emails sent.")
  process.exit(0)
}

const resend = new Resend(resendKey)
let sent = 0
let failed = 0
for (const row of rows) {
  const { error } = await resend.emails.send({
    from,
    to: row.email,
    subject,
    html,
  })
  if (error) {
    console.error("Failed:", row.email, error)
    failed++
  } else {
    console.log("Sent:", row.email)
    sent++
  }
}
console.log(`Done. sent=${sent} failed=${failed}`)