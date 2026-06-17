"use client"

import { Star, ImageIcon } from "lucide-react"
import type { Product } from "@/lib/hooks/useProducts"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/lib/context/LanguageContext"
import { useCart } from "@/lib/context/CartContext"

const categoryKeys: Record<string, string> = {
  "All": "gallery.categories.all",
  "Living Room": "gallery.categories.living",
  "Bedroom": "gallery.categories.bedroom",
  "Dining": "gallery.categories.dining",
  "Office": "gallery.categories.office",
  "Outdoor": "gallery.categories.outdoor",
}

const materialKeys: Record<string, string> = {
  "All": "marketplace.allMaterials",
  "Wanza": "marketplace.materialsList.wanza",
  "Zigba": "marketplace.materialsList.zigba",
  "Kosso": "marketplace.materialsList.kosso",
  "Kerero": "marketplace.materialsList.kerero",
  "Bamboo": "marketplace.materialsList.bamboo",
}

interface ProductCardProps {
  product: Product
  variant: "gallery" | "marketplace"
  /** Called when the user clicks "View details". */
  onOpenDetail: (product: Product) => void
}

export function ProductCard({
  product: p,
  variant,
  onOpenDetail,
}: ProductCardProps) {
  const { t, language } = useLanguage()
  const { addItem, setOpen: setCartOpen } = useCart()
  const isAm = language === "am"
  const productName = isAm && p.name_am ? p.name_am : p.name_en

  const isOutOfStock = !p.in_stock || (p.stock_quantity != null && p.stock_quantity === 0)

  return (
    <div className="card card-base flex flex-col overflow-hidden group">
      {/* Image panel */}
      <div
        className={cn(
          "relative w-full bg-secondary overflow-hidden border-b border-border flex items-center justify-center",
          variant === "gallery" ? "aspect-[16/11]" : "aspect-square"
        )}
      >
        {p.image_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={p.image_url}
            alt={productName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-secondary">
            <ImageIcon size={28} className="text-muted-foreground/40" />
            <span className="font-mono text-[9px] uppercase tracking-[2px] text-muted-foreground/40">
              No photo
            </span>
          </div>
        )}

        {/* Gallery hover overlay */}
        {variant === "gallery" && (
          <div
            className="absolute inset-0 bg-ink/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-6 text-center z-10 cursor-pointer"
            onClick={() => onOpenDetail(p)}
          >
            <span className="font-mono text-[9px] uppercase tracking-[4px] text-primary mb-2">
              {t("gallery.exquisite")}
            </span>
            <p className="text-white/80 text-[13px] leading-relaxed max-w-[240px] mb-4">
              {productName} — {p.category} furniture in {p.material}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-primary px-4 py-2 font-sans text-[12px] font-semibold text-primary-foreground">
              {t("products.viewDetails")}
            </span>
          </div>
        )}

        {/* Marketplace badges */}
        {variant === "marketplace" && (
          <>
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
              <span className="rounded-full bg-white/90 border border-border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-foreground shadow-sm">
                {p.material} {t("marketplace.wood")}
              </span>
              {isOutOfStock && (
                <span className="rounded-full bg-destructive/10 border border-destructive/20 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-destructive shadow-sm backdrop-blur-sm">
                  {t("marketplace.backordered")}
                </span>
              )}
            </div>
            {/* View details button overlay */}
            <button
              onClick={() => onOpenDetail(p)}
              className="absolute bottom-3 left-3 right-3 rounded-[6px] bg-white/95 border border-border px-3 py-1.5 font-sans text-[11px] font-medium text-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 text-center hover:bg-white"
            >
              View details
            </button>
          </>
        )}

        {/* Stars (marketplace only) */}
        {variant === "marketplace" && (
          <div className="absolute top-3 right-3 z-10 flex gap-0.5 rounded-full bg-white/80 border border-border/50 px-2 py-0.5 shadow-sm backdrop-blur-sm">
            {[...Array(p.rating)].map((_, si) => (
              <Star
                key={si}
                size={12}
                className="fill-primary/60 text-primary/70 group-hover:fill-primary group-hover:text-primary transition-all duration-300"
              />
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div
        className={cn(
          "flex flex-1 flex-col justify-between",
          variant === "gallery" ? "p-6" : "p-5"
        )}
      >
        <div>
          {variant === "gallery" && (
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-[9px] uppercase tracking-[2px] text-primary font-semibold">
                {t(categoryKeys[p.category] ?? p.category)}
              </span>
              <span className="font-sans text-[13px] font-bold text-foreground">
                {p.price_display}
              </span>
            </div>
          )}
          {variant === "marketplace" && (
            <span className="font-mono text-[9px] uppercase tracking-[1.5px] text-muted-foreground">
              {t(categoryKeys[p.category] ?? p.category)}
            </span>
          )}
          <h3
            className={cn(
              "font-heading font-bold text-foreground group-hover:text-primary transition-colors",
              variant === "gallery" ? "text-[17px]" : "text-[16px] mt-0.5 mb-1"
            )}
          >
            {productName}
          </h3>
          {variant === "marketplace" && (
            <span className="font-sans text-[14px] font-bold text-foreground">
              {p.price_display}
            </span>
          )}
        </div>

        {/* CTA area */}
        <div
          className={cn(
            "mt-4 pt-3 border-t border-border/50",
            variant === "marketplace" && "flex gap-2"
          )}
        >
          {variant === "gallery" ? (
            <div className="flex items-center justify-between">
              <span className="font-sans text-[12px] text-muted-foreground">
                {t("gallery.sourcedIn")}
              </span>
              <button
                onClick={() => onOpenDetail(p)}
                className="font-sans text-[12px] font-semibold text-primary group-hover:underline flex items-center gap-1"
              >
                {t("gallery.inquireLink")}
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => onOpenDetail(p)}
                className="btn-ghost flex-1 text-[12px] py-2 rounded-[4px]"
              >
                Details
              </button>
              <button
                onClick={() => {
                  if (!isOutOfStock) {
                    addItem(p)
                    setCartOpen(true)
                  }
                }}
                disabled={isOutOfStock}
                className="btn-primary flex-1 text-[12px] py-2 rounded-[4px] disabled:opacity-60"
              >
                Add to cart
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
