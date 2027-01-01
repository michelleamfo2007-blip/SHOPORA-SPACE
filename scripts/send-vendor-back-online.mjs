/**
 * Vendor "we're back" email. Owners from DATABASE_URL (Supabase); DRY_RUN=1 to preview.
 */
import "dotenv/config"
import pg from "pg"
import { Resend } from "resend"

const dbUrl = process.env.DATABASE_URL || process.env.MIGRATE_SOURCE_DATABASE_URL
const resendKey = process.env.RESEND_API_KEY
const from = process.env.OUTAGE_EMAIL_FROM || "Shopora <customersupport@shopora.space>"
const dryRun = process.env.DRY_RUN === "1"

if (!dbUrl) {
  console.error("Set DATABASE_URL")
  process.exit(1)
}
if (!resendKey && !dryRun) {
  console.error("Set RESEND_API_KEY or DRY_RUN=1")
  process.exit(1)
}

const subject = "Shopora is back — your shop is live again"
const html = `<p>Hi,</p>
<p>This is the Shopora team.</p>
<p>Good news: <strong>Shopora is fully working again</strong>. Your shop link and seller dashboard should load as usual.</p>
<p>Please take a moment to open your store and sign in to the app to confirm everything looks right on your side. If anything does not work, reply to this email and we will help straight away.</p>
<p>Thank you for your patience and for selling with Shopora.</p>
<p>Warm regards,<br>Shopora team<br>shopora.space</p>`

const sql = `
SELECT DISTINCT ON (u.email) u.email, u.name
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
    /trial|subscription|renews|billing|black friday is open|payment (was )?rejected|seller|dashboard|outage/i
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
      const subjectLine = String(row.subject ?? "")
      if (SKIP_SUBJECT.test(subjectLine)) continue
      if (VENDOR_FROM.test(from) && /new lower prices|waitlist|approved/i.test(subjectLine)) continue
      const vendorish = VENDOR_FROM.test(from) || VENDOR_SUBJECT.test(subjectLine)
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
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  })
  await client.connect()
  ;({ rows } = await client.query(sql))
  await client.end()
  console.log(`Database: ${rows.length} owner(s)`)
} catch (err) {
  console.warn("Database query failed:", err.message)
}

if (rows.length === 0) {
  console.warn("No owners in DB — using Resend billing history.")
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