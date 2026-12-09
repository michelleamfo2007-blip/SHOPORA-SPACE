import { put } from "@vercel/blob"
import { MAX_UPLOAD_BYTES } from "@/lib/compress-image"

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"])

/** Saves a store image to Vercel Blob. Callers must check store access first. */
export async function uploadStoreImage(
  storeId: string,
  file: File
): Promise<{ url: string } | { error: string; status: number }> {
  if (!ALLOWED_TYPES.has(file.type) && !file.type.startsWith("image/")) {
    return { error: "Only image files are allowed.", status: 400 }
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      error: "Image is too large for upload (max ~3.5MB after compression). Use a smaller photo.",
      status: 413,
    }
  }

  // On Vercel, linked Blob stores auth via OIDC (BLOB_STORE_ID) — token optional.
  // Local dev needs BLOB_READ_WRITE_TOKEN in .env.
  const token = process.env.BLOB_READ_WRITE_TOKEN
  const blobLinked = Boolean(process.env.BLOB_STORE_ID)
  const onVercel = process.env.VERCEL === "1"
  if (!token && !(onVercel && blobLinked)) {
    console.error("Blob not configured: set BLOB_READ_WRITE_TOKEN locally or link the store on Vercel")
    return { error: "Image storage is not configured.", status: 500 }
  }

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"
  const fileName = `store-images/${storeId}/media-${Date.now()}.${ext}`

  try {
    const blob = await put(fileName, file, {
      access: "public",
      ...(token ? { token } : {}),
      addRandomSuffix: false,
      contentType: file.type || "image/jpeg",
    })
    return { url: blob.url }
  } catch (err) {
    console.error("Blob upload error:", err)
    return { error: "Upload failed. Try again with a smaller image.", status: 500 }
  }
}