"use client"

import { useState } from "react"
import { Star, Minus, Plus, ShoppingCart } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import type { Product } from "@/lib/hooks/useProducts"
import { useLanguage } from "@/lib/context/LanguageContext"
import { useCart } from "@/lib/context/CartContext"
import { formatETB } from "@/lib/format"
import { cn } from "@/lib/utils"

const categoryKeys: Record<string, string> = {
  "Living Room": "gallery.categories.living",
  "Bedroom": "gallery.categories.bedroom",
  "Dining": "gallery.categories.dining",
  "Office": "gallery.categories.office",
  "Outdoor": "gallery.categories.outdoor",
}

interface ProductDetailModalProps {
  product: Product | null
  open: boolean
  onClose: () => void
  /** Gallery-only mode hides the Add to Cart button. */
  mode?: "gallery" | "marketplace"
}

export function ProductDetailModal({
  product,
  open,
  onClose,
  mode = "marketplace",
}: ProductDetailModalProps) {
  const { t, language } = useLanguage()
  const { addItem, setOpen: setCartOpen } = useCart()
  const [qty, setQty] = useState(1)

  if (!product) return null

  const isAm = language === "am"
  const name = isAm && product.name_am ? product.name_am : product.name_en
  const desc =
    isAm && product.description_am
      ? product.description_am
      : product.description_en
  const isOutOfStock =
    !product.in_stock ||
    (product.stock_quantity != null && product.stock_quantity === 0)

  const handleAddToCart = () => {
    addItem(product, qty)
    setQty(1)
    setCartOpen(true)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square bg-secondary">
            {product.image_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={product.image_url}
                alt={name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <div className="flex gap-0.5">
                  {[...Array(product.rating)].map((_, i) => (
                    <Star
                      key={i}
                      size={24}
                      className="fill-primary/30 text-primary/50"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col p-6 gap-4">
            <DialogHeader className="text-left p-0 gap-1">
              <span className="font-mono text-[9px] uppercase tracking-[2px] text-primary">
                {t(categoryKeys[product.category] ?? product.category)}
              </span>
              <DialogTitle className="text-[22px] leading-tight">{name}</DialogTitle>
              <DialogDescription className="sr-only">
                Details for {name}
              </DialogDescription>
            </DialogHeader>

            {/* Rating + Material */}
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {[...Array(product.rating)].map((_, i) => (
                  <Star key={i} size={14} className="fill-primary text-primary" />
                ))}
              </div>
              <span className="font-sans text-[12px] text-muted-foreground">
                {product.material} wood
              </span>
              {isOutOfStock && (
                <span className="rounded-full bg-destructive/10 border border-destructive/20 px-2 py-0.5 font-mono text-[9px] uppercase text-destructive">
                  Out of stock
                </span>
              )}
            </div>

            {/* Description */}
            {desc && (
              <p className="font-sans text-[14px] leading-relaxed text-muted-foreground">
                {desc}
              </p>
            )}

            {/* Price */}
            <p className="font-heading text-[24px] font-bold text-foreground">
              {product.price_display}
            </p>

            {/* Quantity + Add to cart (marketplace only) */}
            {mode === "marketplace" && !isOutOfStock && (
              <div className="flex flex-col gap-3 mt-auto pt-2">
                <div className="flex items-center gap-3">
                  <span className="font-sans text-[13px] text-muted-foreground">
                    Quantity
                  </span>
                  <div className="flex items-center rounded-[8px] border border-border">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-secondary transition-colors rounded-l-[8px]"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="flex h-9 w-10 items-center justify-center font-sans text-[14px] font-semibold text-foreground">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="flex h-9 w-9 items-center justify-center text-foreground hover:bg-secondary transition-colors rounded-r-[8px]"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <button
                  onClick={handleAddToCart}
                  className="btn-primary w-full py-3 text-[14px] font-semibold flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={16} />
                  Add to cart — {formatETB(product.price_val * qty)}
                </button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
