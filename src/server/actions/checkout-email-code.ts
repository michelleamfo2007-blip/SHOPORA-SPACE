"use server"

import { sendCheckoutEmailCode } from "@/lib/checkout-email-code"

export async function sendCheckoutEmailCodeAction(storeId: string, email: string, storeName: string) {
  return sendCheckoutEmailCode(storeId, email, storeName)
}