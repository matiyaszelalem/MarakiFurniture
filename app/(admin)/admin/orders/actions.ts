"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"

const statusSchema = z.enum([
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
])

export async function updateOrderStatus(
  id: number,
  newStatus: string
): Promise<{ ok: boolean; error?: string }> {
  const parsed = statusSchema.safeParse(newStatus)
  if (!parsed.success) {
    return { ok: false, error: "Invalid status value." }
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("orders")
    .update({ status: parsed.data })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }

  revalidatePath("/admin/orders")
  revalidatePath(`/admin/orders/${id}`)
  revalidatePath("/admin")
  return { ok: true }
}

export async function deleteOrder(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase.from("orders").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/orders")
  revalidatePath("/admin")
  return { ok: true }
}
