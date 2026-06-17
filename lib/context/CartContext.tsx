"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react"
import type { Product } from "@/lib/hooks/useProducts"

/** A cart line item. */
export interface CartItem {
  product: Product
  quantity: number
}

interface CartContextValue {
  items: CartItem[]
  /** Add or increment the product's quantity. */
  addItem: (product: Product, qty?: number) => void
  /** Set a specific item's quantity (0 or less removes it). */
  updateQty: (productId: number, qty: number) => void
  /** Remove an item entirely. */
  removeItem: (productId: number) => void
  /** Clear the whole cart. */
  clear: () => void
  /** Derived: total number of items. */
  count: number
  /** Derived: subtotal in ETB (raw number). */
  subtotal: number
  /** Open / close the cart drawer — controlled by Navbar. */
  open: boolean
  setOpen: (v: boolean) => void
  /** Whether to show a temporary mobile cart button (pops out when adding). */
  showMobileCart: boolean
  setShowMobileCart: (v: boolean) => void
}

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = "maraki-cart"

function loadFromStorage(): CartItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveToStorage(items: CartItem[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    /* quota exceeded — ignore */
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [open, setOpen] = useState(false)
  const [showMobileCart, setShowMobileCart] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  // Hydrate from localStorage after mount.
  useEffect(() => {
    setItems(loadFromStorage())
    setHydrated(true)
  }, [])

  // Persist on change (skip the initial hydration write).
  useEffect(() => {
    if (hydrated) saveToStorage(items)
  }, [items, hydrated])

  const addItem = useCallback((product: Product, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty }
        return next
      }
      return [...prev, { product, quantity: qty }]
    })
    // Show a temporary mobile cart button so users on small screens notice the cart.
    if (typeof window !== 'undefined') {
      setShowMobileCart(true)
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current)
      timeoutRef.current = window.setTimeout(() => setShowMobileCart(false), 4000)
    }
  }, [])

  const updateQty = useCallback((productId: number, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.product.id !== productId)
        : prev.map((i) =>
            i.product.id === productId ? { ...i, quantity: qty } : i
          )
    )
  }, [])

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = items.reduce((s, i) => s + i.quantity, 0)
  const subtotal = items.reduce(
    (s, i) => s + i.product.price_val * i.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQty,
        removeItem,
        clear,
        count,
        subtotal,
        open,
        setOpen,
        showMobileCart,
        setShowMobileCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>")
  return ctx
}
