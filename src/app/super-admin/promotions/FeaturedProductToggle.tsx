"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { toggleProductFeaturedAction } from "@/server/actions/super-admin"
import { Button } from "@/components/ui/button"

export function FeaturedProductToggle({ productId, featured: initial }: { productId: string; featured: boolean }) {
  const [featured, setFeatured] = useState(initial)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    setLoading(true)
    try {
      const next = !featured
      const res = await toggleProductFeaturedAction(productId, next)
      if (res.success) setFeatured(next)
    } catch {
      alert("Could not update featured status")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant={featured ? "default" : "outline"}
      size="sm"
      disabled={loading}
      onClick={() => void toggle()}
      className={featured ? "bg-amber-500 text-white hover:bg-amber-600" : "font-semibold"}
    >
      <Star className={`mr-1.5 h-4 w-4 ${featured ? "fill-current" : ""}`} />
      {featured ? "Featured" : "Feature"}
    </Button>
  )
}