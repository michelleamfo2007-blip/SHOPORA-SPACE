import { Body, Container, Head, Heading, Hr, Html, Preview, Text } from "@react-email/components"
import * as React from "react"

export function CheckoutVerifyEmail({
  storeName,
  code,
  minutesValid,
}: {
  storeName: string
  code: string
  minutesValid: number
}) {
  return (
    <Html>
      <Head />
      <Preview>Your {storeName} checkout code: {code}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={eyebrow}>{storeName}</Text>
          <Heading style={h1}>Confirm your email</Heading>
          <Text style={text}>
            Enter this code on the checkout page to place your order. It confirms we can email you order updates.
          </Text>
          <Text style={otpStyle}>{code}</Text>
          <Text style={muted}>Valid for {minutesValid} minutes. If you didn&apos;t start checkout, you can ignore this.</Text>
          <Hr style={hr} />
          <Text style={footer}>Shopora · order notifications</Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: "#f3efe8",
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',
  padding: "24px 0",
}
const container = { backgroundColor: "#fff", margin: "0 auto", padding: "40px 32px", maxWidth: "560px" }
const eyebrow = { color: "#78716c", fontSize: "11px", letterSpacing: "3px", textTransform: "uppercase" as const, margin: "0 0 8px" }
const h1 = { color: "#1c1917", fontFamily: "Georgia,serif", fontSize: "28px", fontWeight: "400", margin: "0 0 16px" }
const text = { color: "#44403c", fontSize: "15px", lineHeight: "24px", margin: "0 0 20px" }
const otpStyle = {
  color: "#1c1917",
  fontSize: "36px",
  letterSpacing: "8px",
  fontWeight: "600" as const,
  textAlign: "center" as const,
  margin: "8px 0 16px",
}
const muted = { color: "#78716c", fontSize: "13px", margin: "0 0 24px", textAlign: "center" as const }
const hr = { borderColor: "#f0ece6", margin: "28px 0 16px" }
const footer = { color: "#a8a29e", fontSize: "12px", margin: "0" }

export default CheckoutVerifyEmail