import { notFound } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { OrderDetailView } from "./OrderDetailView"

type OrderDetail = {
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

type OrderItem = {
  id: number
  product_name: string
  unit_price: number
  quantity: number
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) notFound()

  const supabase = createAdminClient()

  const [orderRes, itemsRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, order_number, customer_name, customer_email, customer_phone, shipping_address, notes, status, payment_status, subtotal, created_at"
      )
      .eq("id", numericId)
      .maybeSingle(),
    supabase
      .from("order_items")
      .select("id, product_name, unit_price, quantity")
      .eq("order_id", numericId)
      .order("id"),
  ])

  const order = orderRes.data as OrderDetail | null
  if (!order) notFound()

  const items: OrderItem[] = (itemsRes.data as OrderItem[] | null) ?? []

  return <OrderDetailView order={order} items={items} />
}
