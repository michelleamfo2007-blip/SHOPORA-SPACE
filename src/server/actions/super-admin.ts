"use server"

import { db } from "@/lib/db"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import { revalidatePath } from "next/cache"
import { StoreStatus } from "@prisma/client"
import { sendBlackFridayGrantEmail } from "@/lib/black-friday-email"

export async function toggleStoreStatusAction(storeId: string, currentStatus: StoreStatus) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    throw new Error("Unauthorized")
  }

  const user = await db.user.findUnique({ where: { id: session.user.id } })
  if (user?.platformRole !== "SUPER_ADMIN") {
    throw new Error("Unauthorized: Only Super Admins can perform this action.")
  }

  const newStatus = currentStatus === "ACTIVE" ? "SUSPENDED" : "ACTIVE"

  await db.store.update({
    where: { id: storeId },
    data: { status: newStatus }
  })

  revalidatePath("/super-admin/moderation")
  revalidatePath("/super-admin/sellers")
  
  return { success: true, newStatus }
}

export async function toggleProductFeaturedAction(productId: string, featured: boolean) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error("Unauthorized")

  const user = await db.user.findUnique({ where: { id: session.user.id } })
  if (user?.platformRole !== "SUPER_ADMIN") throw new Error("Unauthorized")

  await db.product.update({
    where: { id: productId },
    data: { isFeatured: featured },
  })

  revalidatePath("/super-admin/promotions")
  return { success: true as const, featured }
}

export async function adminArchiveProductAction(productId: string) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) throw new Error("Unauthorized")

  const user = await db.user.findUnique({ where: { id: session.user.id } })
  if (user?.platformRole !== "SUPER_ADMIN") throw new Error("Unauthorized")

  await db.product.update({
    where: { id: productId },
    data: { status: "ARCHIVED", visibility: "HIDDEN", isActive: false },
  })

  revalidatePath("/super-admin/products")
  revalidatePath("/super-admin/moderation")
  return { success: true as const }
}

export async function setStoreBlackFridayAccessAction(storeId: string, grant: boolean) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return { error: "Unauthorized" }

  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { platformRole: true } })
  if (user?.platformRole !== "SUPER_ADMIN") return { error: "Unauthorized" }

  const store = await db.store.update({
    where: { id: storeId },
    data: grant
      ? { blackFridayAccess: true }
      : { blackFridayAccess: false, blackFridayOn: false },
    select: {
      id: true,
      name: true,
      members: {
        where: { role: "OWNER" },
        select: { user: { select: { email: true, name: true } } },
      },
    },
  })

  if (grant) {
    for (const member of store.members) {
      if (!member.user.email) continue
      try {
        await sendBlackFridayGrantEmail({
          to: member.user.email,
          ownerName: member.user.name,
          storeName: store.name,
          storeId: store.id,
        })
      } catch (err) {
        console.error("Failed to send Black Friday grant email", err)
      }
    }
  }

  revalidatePath("/super-admin/sellers")
  revalidatePath("/", "layout")
  return { success: true as const }
}
