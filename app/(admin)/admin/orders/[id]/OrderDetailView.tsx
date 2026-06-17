"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import { Badge } from "@/components/admin/Badge"
import { updateOrderStatus } from "../actions"
import { formatETB, formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import { useToast } from "@/components/ui/toast"

const STATUS_VARIANT: Record<
  string,
  "neutral" | "warning" | "info" | "success" | "destructive"
> = {
  pending: "warning",
  confirmed: "info",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "destructive",
}

const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const

export type OrderDetail = {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  shipping_address: string
  notes: string | null
  status: string
  payment_status: string
  subtotal: number
  created_at: string
}

export type OrderItem = {
  id: number
  product_name: string
  unit_price: number
  quantity: number
}

interface OrderDetailViewProps {
  order: OrderDetail
  items: OrderItem[]
}

export function OrderDetailView({ order, items }: OrderDetailViewProps) {
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()
  const router = useRouter()

  const [status, setStatus] = useState<string>(order?.status ?? "pending")

  const handleStatusChange = async () => {
    setSaving(true)
    try {
      const res = await updateOrderStatus(order.id, status)
      if (res.ok) {
        toast({ title: "Status updated" })
        router.refresh()
      } else {
        toast({ title: "Update failed", description: res.error, variant: "error" })
      }
    } finally {
      setSaving(false)
    }
  }

  const backLink = (
    <Link
      href="/admin/orders"
      className="inline-flex w-fit items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft size={15} />
      Back to orders
    </Link>
  )

  return (
    <div className="flex flex-col gap-6">
      {backLink}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Order info */}
        <div className="card-base p-6 lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-heading text-[20px] font-bold text-foreground">
                Order {order.order_number}
              </h1>
              <p className="mt-0.5 font-sans text-[13px] text-muted-foreground">
                Placed {formatDateTime(order.created_at)}
              </p>
            </div>
            <Badge variant={STATUS_VARIANT[order.status] ?? "neutral"}>
              {order.status}
            </Badge>
          </div>

          {/* Customer details */}
          <div>
            <h2 className="font-heading text-[15px] font-bold text-foreground mb-3">
              Customer
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 font-sans text-[14px]">
              <div>
                <span className="text-muted-foreground">Name:</span>{" "}
                <span className="text-foreground font-medium">
                  {order.customer_name}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Email:</span>{" "}
                <a
                  href={`mailto:${order.customer_email}`}
                  className="text-primary hover:underline"
                >
                  {order.customer_email}
                </a>
              </div>
              {order.customer_phone && (
                <div>
                  <span className="text-muted-foreground">Phone:</span>{" "}
                  <span className="text-foreground">{order.customer_phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Shipping */}
          <div>
            <h2 className="font-heading text-[15px] font-bold text-foreground mb-2">
              Shipping address
            </h2>
            <p className="font-sans text-[14px] text-foreground whitespace-pre-line">
              {order.shipping_address}
            </p>
          </div>

          {order.notes && (
            <div>
              <h2 className="font-heading text-[15px] font-bold text-foreground mb-2">
                Notes
              </h2>
              <p className="font-sans text-[14px] text-muted-foreground whitespace-pre-line">
                {order.notes}
              </p>
            </div>
          )}

          {/* Line items */}
          <div>
            <h2 className="font-heading text-[15px] font-bold text-foreground mb-3">
              Items
            </h2>
            {items.length === 0 ? (
              <p className="font-sans text-[13px] text-muted-foreground">
                No items in this order.
              </p>
            ) : (
              <div className="overflow-hidden rounded-[8px] border border-border">
                <table className="w-full">
                  <thead>
                    <tr className="bg-secondary/30">
                      <th className="px-4 py-2.5 text-left font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                        Product
                      </th>
                      <th className="px-4 py-2.5 text-right font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                        Price
                      </th>
                      <th className="px-4 py-2.5 text-right font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                        Qty
                      </th>
                      <th className="px-4 py-2.5 text-right font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t border-border/60"
                      >
                        <td className="px-4 py-3 font-sans text-[14px] text-foreground">
                          {item.product_name}
                        </td>
                        <td className="px-4 py-3 text-right font-sans text-[13px] text-muted-foreground">
                          {formatETB(item.unit_price)}
                        </td>
                        <td className="px-4 py-3 text-right font-sans text-[13px] text-foreground">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-3 text-right font-sans text-[14px] font-semibold text-foreground">
                          {formatETB(item.unit_price * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-border">
                      <td
                        colSpan={3}
                        className="px-4 py-3 text-right font-sans text-[14px] font-semibold text-foreground"
                      >
                        Total
                      </td>
                      <td className="px-4 py-3 text-right font-sans text-[16px] font-bold text-foreground">
                        {formatETB(order.subtotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Status update panel */}
        <div className="card-base p-6 h-fit flex flex-col gap-5">
          <h2 className="font-heading text-[15px] font-bold text-foreground">
            Update status
          </h2>
          <div className="flex flex-col gap-3">
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={cn(
                  "h-[42px] w-full appearance-none rounded-[8px] border bg-background px-3.5 pr-9 font-sans text-[15px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12",
                  "border-border"
                )}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <ArrowLeft
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rotate-[-90deg] text-muted-foreground"
              />
            </div>
            <button
              onClick={handleStatusChange}
              disabled={saving || status === order.status}
              className="btn-primary px-5 py-2.5 text-[14px] disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="mr-2 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save size={16} className="mr-1.5" />
                  Update status
                </>
              )}
            </button>
          </div>

          <div className="border-t border-border pt-4 mt-auto">
            <div className="flex justify-between font-sans text-[13px]">
              <span className="text-muted-foreground">Payment</span>
              <Badge
                variant={
                  order.payment_status === "paid" ? "success" : "warning"
                }
              >
                {order.payment_status}
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
