import { createAdminClient } from "@/lib/supabase/admin"
import { createProduct } from "../actions"
import { ProductForm } from "@/components/admin/ProductForm"
import { PageHeader } from "@/components/admin/PageHeader"
import type { CategoryRow, MaterialRow } from "../constants"

export default async function NewProductPage() {
  const supabase = createAdminClient()

  const [{ data: categories }, { data: materials }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("materials").select("*").order("sort_order"),
  ])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalog"
        title="Add product"
        description="Create a new furniture item for the catalog."
      />
      <ProductForm
        action={createProduct}
        submitLabel="Create product"
        categories={(categories as CategoryRow[]) ?? []}
        materials={(materials as MaterialRow[]) ?? []}
      />
    </div>
  )
}
