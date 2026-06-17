"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { toProductKey } from "@/lib/slugify"
import type { ProductFormState } from "./constants"

const productSchema = z.object({
  product_key: z
    .string()
    .min(1, "Key is required")
    .max(80, "Key is too long"),
  name_en: z.string().min(1, "English name is required").max(120),
  name_am: z.string().max(120).optional().or(z.literal("")),
  category: z.string().min(1, "Select a category"),
  material: z.string().min(1, "Select a material"),
  price_val: z.coerce
    .number({ message: "Enter a valid price" })
    .int({ message: "Price must be a whole number" })
    .min(0, "Price cannot be negative"),
  rating: z.coerce
    .number({ message: "Enter a rating" })
    .int()
    .min(1, "Minimum 1")
    .max(5, "Maximum 5"),
  in_stock: z.boolean(),
  sku: z.string().max(60).optional().or(z.literal("")),
  cost_val: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .default(0),
  stock_quantity: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .default(0),
  low_stock_threshold: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .default(3),
  image_url: z.string().max(500).optional().or(z.literal("")),
  description_en: z.string().max(1000).optional().or(z.literal("")),
  description_am: z.string().max(1000).optional().or(z.literal("")),
})

function formatPriceETB(value: number): string {
  return `${value.toLocaleString("en-US")} ETB`
}

/**
 * Generate a unique product_key from the English name.
 * If the generated key already exists in DB, appends a numeric suffix.
 */
async function uniqueProductKey(
  baseName: string,
  excludeId?: number
): Promise<string> {
  let key = toProductKey(baseName)
  const supabase = createAdminClient()
  let suffix = ""

  for (let i = 0; i < 20; i++) {
    const candidate = i === 0 ? key : `${key}${suffix}`
    let query = supabase
      .from("products")
      .select("id")
      .eq("product_key", candidate)
    if (excludeId) query = query.neq("id", excludeId)
    const { data } = await query.limit(1)
    if (!data || data.length === 0) return candidate
    suffix = `-${i + 2}`
  }

  // Fallback: use a timestamp
  return `${key}-${Date.now()}`
}

export async function createProduct(
  prevState: ProductFormState | undefined,
  formData: FormData
): Promise<ProductFormState> {
  const nameEn = (formData.get("name_en") as string) ?? ""

  // Auto-generate product_key from name; allow override if explicitly provided.
  let rawKey = (formData.get("product_key") as string) ?? ""
  if (!rawKey.trim()) {
    rawKey = await uniqueProductKey(nameEn)
  } else {
    // Ensure the user-supplied key is unique.
    rawKey = await uniqueProductKey(rawKey)
  }

  const parsed = productSchema.safeParse({
    product_key: rawKey,
    name_en: formData.get("name_en"),
    name_am: formData.get("name_am"),
    category: formData.get("category"),
    material: formData.get("material"),
    price_val: formData.get("price_val"),
    rating: formData.get("rating"),
    in_stock: formData.get("in_stock") === "on",
    sku: formData.get("sku"),
    cost_val: formData.get("cost_val"),
    stock_quantity: formData.get("stock_quantity"),
    low_stock_threshold: formData.get("low_stock_threshold"),
    image_url: formData.get("image_url"),
    description_en: formData.get("description_en"),
    description_am: formData.get("description_am"),
  })

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString()
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors }
  }

  const v = parsed.data
  const supabase = createAdminClient()

  const { error } = await supabase.from("products").insert({
    product_key: v.product_key,
    name_en: v.name_en,
    name_am: v.name_am || null,
    category: v.category,
    material: v.material,
    price_val: v.price_val,
    price_display: formatPriceETB(v.price_val),
    rating: v.rating,
    in_stock: v.in_stock,
    sku: v.sku || null,
    cost_val: v.cost_val ?? 0,
    stock_quantity: v.stock_quantity ?? 0,
    low_stock_threshold: v.low_stock_threshold ?? 3,
    image_url: v.image_url || null,
    description_en: v.description_en || null,
    description_am: v.description_am || null,
  })

  if (error) {
    return { ok: false, error: error.message }
  }

  revalidatePath("/admin/products")
  revalidatePath("/admin")
  redirect("/admin/products")
}

export async function updateProduct(
  id: number,
  prevState: ProductFormState | undefined,
  formData: FormData
): Promise<ProductFormState> {
  const nameEn = (formData.get("name_en") as string) ?? ""
  let rawKey = (formData.get("product_key") as string) ?? ""
  if (!rawKey.trim()) {
    rawKey = await uniqueProductKey(nameEn, id)
  } else {
    rawKey = await uniqueProductKey(rawKey, id)
  }

  const parsed = productSchema.safeParse({
    product_key: rawKey,
    name_en: formData.get("name_en"),
    name_am: formData.get("name_am"),
    category: formData.get("category"),
    material: formData.get("material"),
    price_val: formData.get("price_val"),
    rating: formData.get("rating"),
    in_stock: formData.get("in_stock") === "on",
    sku: formData.get("sku"),
    cost_val: formData.get("cost_val"),
    stock_quantity: formData.get("stock_quantity"),
    low_stock_threshold: formData.get("low_stock_threshold"),
    image_url: formData.get("image_url"),
    description_en: formData.get("description_en"),
    description_am: formData.get("description_am"),
  })

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]?.toString()
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { ok: false, error: "Please fix the highlighted fields.", fieldErrors }
  }

  const v = parsed.data
  const supabase = createAdminClient()

  const { error } = await supabase
    .from("products")
    .update({
      product_key: v.product_key,
      name_en: v.name_en,
      name_am: v.name_am || null,
      category: v.category,
      material: v.material,
      price_val: v.price_val,
      price_display: formatPriceETB(v.price_val),
      rating: v.rating,
      in_stock: v.in_stock,
      sku: v.sku || null,
      cost_val: v.cost_val ?? 0,
      stock_quantity: v.stock_quantity ?? 0,
      low_stock_threshold: v.low_stock_threshold ?? 3,
      image_url: v.image_url || null,
      description_en: v.description_en || null,
      description_am: v.description_am || null,
    })
    .eq("id", id)

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "A product with this key already exists.",
        fieldErrors: { product_key: "This key is already in use." },
      }
    }
    return { ok: false, error: error.message }
  }

  revalidatePath("/admin/products")
  revalidatePath(`/admin/products/${id}/edit`)
  revalidatePath("/admin")
  redirect("/admin/products")
}

export async function deleteProduct(id: number): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/products")
  revalidatePath("/admin")
  return { ok: true }
}
