import { createAdminClient } from "@/lib/supabase/admin"
import OrdersTable from "./OrdersTable"

type OrderRow = {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  status: string
  payment_status: string
  subtotal: number
  created_at: string
}

export default async function OrdersPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_email, status, payment_status, subtotal, created_at"
    )
    .order("created_at", { ascending: false })

  const rows: OrderRow[] = data ?? []

  return <OrdersTable rows={rows} />
}
