"use server"

import { db } from "@/lib/db"
import { hash } from "bcryptjs"
import { validateCustomerEmail } from "@/lib/email-address"
import { claimStoreInvites } from "@/lib/team"


export async function signUpAction(formData: FormData) {
  try {
    const name = formData.get("name") as string
    const emailRaw = formData.get("email") as string
    const password = formData.get("password") as string

    if (!emailRaw || !password || !name) {
      return { error: "Missing required fields" }
    }

    const emailCheck = validateCustomerEmail(emailRaw)
    if (!emailCheck.ok) {
      return { error: emailCheck.error }
    }
    const email = emailCheck.email

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return { error: "User with this email already exists" }
    }

    const passwordHash = await hash(password, 10)

    const user = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
      }
    })
    await claimStoreInvites(user.id, user.email)

    return { success: true }
  } catch (error: any) {
    console.error("Signup Error:", error);
    return { error: `Server error: ${error.message || String(error)}` }
  }
}
