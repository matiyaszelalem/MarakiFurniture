import { NextResponse } from "next/server"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"

/**
 * POST /api/orders
 *
 * Order-capture endpoint (no payment gateway). Creates an order + its line
 * items, decrements product stock, and returns the created order with its
 * generated order number (MK-YYYY-NNNN).
 *
 * Uses the service-role admin client so it works for anonymous guest checkout
 * regardless of RLS — this is intentional: anyone may place an order.
 */

const orderItemSchema = z.object({
  product_id: z.number().int().positive(),
  product_name: z.string().min(1).max(200),
  unit_price: z.number().int().min(0),
  quantity: z.number().int().min(1).max(999),
})

const createOrderSchema = z.object({
  customer_name: z.string().min(1).max(120),
  customer_email: z.string().email().max(200),
  customer_phone: z.string().max(40).optional().nullable(),
  shipping_address: z.string().min(1).max(600),
  notes: z.string().max(2000).optional().nullable(),
  items: z.array(orderItemSchema).min(1).max(100),
})

/**
 * Generate a sequential order number for the current year: MK-2026-0001.
 * Looks up the highest existing suffix for the year and increments it.
 */
async function generateOrderNumber(
  supabase: ReturnType<typeof createAdminClient>
): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `MK-${year}-`

  const { data, error } = await supabase
    .from("orders")
    .select("order_number")
    .like("order_number", `${prefix}%`)
    .order("order_number", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw error

  let next = 1
  if (data?.order_number) {
    const suffix = data.order_number.slice(prefix.length)
    const parsed = parseInt(suffix, 10)
    if (!Number.isNaN(parsed)) next = parsed + 1
  }

  return `${prefix}${String(next).padStart(4, "0")}`
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    )
  }

  const parsed = createOrderSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 422 }
    )
  }

  const { items, ...orderFields } = parsed.data
  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0)

  const supabase = createAdminClient()

  try {
    const order_number = await generateOrderNumber(supabase)

    // 1. Insert the order row.
    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        order_number,
        customer_name: orderFields.customer_name,
        customer_email: orderFields.customer_email,
        customer_phone: orderFields.customer_phone ?? null,
        shipping_address: orderFields.shipping_address,
        notes: orderFields.notes ?? null,
        status: "pending",
        payment_status: "unpaid",
        subtotal,
      })
      .select()
      .single()

    if (orderErr || !order) {
      return NextResponse.json(
        { error: orderErr?.message ?? "Failed to create order." },
        { status: 500 }
      )
    }

    // 2. Insert the line items.
    const itemRows = items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      product_name: i.product_name,
      unit_price: i.unit_price,
      quantity: i.quantity,
    }))

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(itemRows)

    if (itemsErr) {
      // Best-effort cleanup: delete the orphaned order.
      await supabase.from("orders").delete().eq("id", order.id)
      return NextResponse.json(
        { error: "Failed to create order items." },
        { status: 500 }
      )
    }

    // 3. Decrement stock for each product (best-effort, non-blocking on error).
    await Promise.all(
      items.map(async (i) => {
        // Only decrement if stock_quantity is tracked (> 0).
        const { data: prod } = await supabase
          .from("products")
          .select("stock_quantity")
          .eq("id", i.product_id)
          .maybeSingle()

        const current = prod?.stock_quantity
        if (typeof current === "number" && current > 0) {
          await supabase
            .from("products")
            .update({
              stock_quantity: Math.max(0, current - i.quantity),
              // Flip in_stock off if we drained to zero.
              in_stock: current - i.quantity > 0,
            })
            .eq("id", i.product_id)
        }
      })
    )

    return NextResponse.json(
      {
        ok: true,
        order_number: order.order_number,
        order_id: order.id,
        subtotal,
      },
      { status: 201 }
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json(
      { error: `Failed to create order: ${message}` },
      { status: 500 }
    )
  }
}
