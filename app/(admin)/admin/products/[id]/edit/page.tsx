import { notFound } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { updateProductAction } from "./action"
import {
  ProductForm,
  type ProductFormValues,
} from "@/components/admin/ProductForm"
import { PageHeader } from "@/components/admin/PageHeader"
import type { CategoryRow, MaterialRow } from "../../constants"

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) notFound()

  const supabase = createAdminClient()

  const [productResult, categoriesResult, materialsResult] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, product_key, name_en, name_am, category, material, price_val, rating, in_stock, sku, cost_val, stock_quantity, low_stock_threshold, image_url, description_en, description_am"
      )
      .eq("id", numericId)
      .single(),
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("materials").select("*").order("sort_order"),
  ])

  const { data } = productResult
  if (!data) notFound()

  const initial: ProductFormValues = {
    id: data.id,
    product_key: data.product_key ?? "",
    name_en: data.name_en ?? "",
    name_am: data.name_am ?? "",
    category: data.category ?? "",
    material: data.material ?? "",
    price_val: data.price_val ?? 0,
    rating: data.rating ?? 5,
    in_stock: data.in_stock ?? true,
    sku: data.sku ?? "",
    cost_val: data.cost_val ?? 0,
    stock_quantity: data.stock_quantity ?? 0,
    low_stock_threshold: data.low_stock_threshold ?? 3,
    image_url: data.image_url ?? "",
    description_en: data.description_en ?? "",
    description_am: data.description_am ?? "",
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalog"
        title="Edit product"
        description="Update the details for this furniture item."
      />
      <ProductForm
        action={updateProductAction}
        initial={initial}
        submitLabel="Save changes"
        categories={(categoriesResult.data as CategoryRow[]) ?? []}
        materials={(materialsResult.data as MaterialRow[]) ?? []}
      />
    </div>
  )
}
