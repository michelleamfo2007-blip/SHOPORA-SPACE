"use client"

import { useState } from "react"
import { adminArchiveProductAction } from "@/server/actions/super-admin"
import { Button } from "@/components/ui/button"

export function AdminTakeDownButton({ productId, archived }: { productId: string; archived: boolean }) {
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(archived)

  if (done) {
    return <span className="text-xs font-semibold text-slate-500">Archived</span>
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={loading}
      className="font-semibold text-rose-600 hover:bg-rose-50 border-rose-200"
      onClick={async () => {
        if (!confirm("Archive this product? It will be hidden from the store.")) return
        setLoading(true)
        try {
          await adminArchiveProductAction(productId)
          setDone(true)
        } catch {
          alert("Could not archive product")
        } finally {
          setLoading(false)
        }
      }}
    >
      {loading ? "…" : "Take down"}
    </Button>
  )
}