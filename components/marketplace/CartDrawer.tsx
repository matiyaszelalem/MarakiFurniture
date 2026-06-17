"use client"

import Link from "next/link"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useCart } from "@/lib/context/CartContext"
import { formatETB } from "@/lib/format"

export function CartDrawer() {
  const { items, updateQty, removeItem, clear, subtotal, count, open, setOpen } =
    useCart()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex flex-col p-0 w-full sm:max-w-[420px]"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border p-6 pb-4">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag size={18} />
            Cart
            {count > 0 && (
              <span className="ml-auto font-mono text-[12px] font-normal text-muted-foreground">
                {count} item{count !== 1 ? "s" : ""}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 px-6 text-center">
              <ShoppingBag size={32} className="text-muted-foreground/50" />
              <p className="font-sans text-[14px] text-muted-foreground">
                Your cart is empty
              </p>
              <Link
                href="/marketplace"
                onClick={() => setOpen(false)}
                className="btn-primary mt-2 px-5 py-2 text-[13px]"
              >
                Browse marketplace
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-4 px-6 py-4">
                  {/* Thumbnail */}
                  {item.product.image_url ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.product.image_url}
                      alt=""
                      className="h-16 w-16 shrink-0 rounded-[8px] border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[8px] border border-border bg-secondary">
                      <ShoppingBag size={16} className="text-muted-foreground" />
                    </div>
                  )}

                  {/* Details */}
                  <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                    <p className="font-sans text-[14px] font-semibold text-foreground truncate">
                      {item.product.name_en}
                    </p>
                    <p className="font-sans text-[13px] font-medium text-muted-foreground">
                      {item.product.price_display}
                    </p>

                    {/* Qty controls */}
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex items-center rounded-[6px] border border-border">
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="flex h-7 w-7 items-center justify-center font-sans text-[13px] font-semibold text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Line total */}
                  <span className="shrink-0 font-sans text-[14px] font-bold text-foreground">
                    {formatETB(item.product.price_val * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-sans text-[14px] text-muted-foreground">Subtotal</span>
              <span className="font-heading text-[20px] font-bold text-foreground">
                {formatETB(subtotal)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-[14px] font-semibold"
            >
              Proceed to checkout
            </Link>
            <button
              type="button"
              onClick={clear}
              className="mt-2 w-full text-center font-sans text-[12px] text-muted-foreground hover:text-destructive transition-colors"
            >
              Clear cart
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
