"use client"

import { useRef, useState } from "react"
import { ImageIcon, Loader2, X } from "lucide-react"
import { toast } from "sonner"

export function VariantImageUpload({
  storeId,
  imageUrl,
  label,
  onChange,
}: {
  storeId: string
  imageUrl: string
  label?: string
  onChange: (url: string) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image.")
      return
    }
    setUploading(true)
    try {
      const { compressImageForUpload, MAX_UPLOAD_BYTES } = await import("@/lib/compress-image")
      let uploadFile = await compressImageForUpload(file)
      if (uploadFile.size > MAX_UPLOAD_BYTES) {
        throw new Error("Image is still too large. Try a smaller photo.")
      }
      const fd = new FormData()
      fd.append("file", uploadFile)
      fd.append("storeId", storeId)
      const res = await fetch("/api/upload", { method: "POST", body: fd, credentials: "include" })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || data.error) throw new Error(data.error || "Upload failed")
      onChange(data.url!)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 hover:border-slate-400"
        title={label || "Upload variant photo"}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageIcon className="h-5 w-5 text-slate-400" />
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/80">
            <Loader2 className="h-4 w-4 animate-spin text-slate-600" />
          </span>
        )}
      </button>
      {imageUrl && (
        <button
          type="button"
          className="text-[10px] text-slate-500 underline"
          onClick={() => onChange("")}
        >
          Remove
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void upload(file)
          e.target.value = ""
        }}
      />
    </div>
  )
}