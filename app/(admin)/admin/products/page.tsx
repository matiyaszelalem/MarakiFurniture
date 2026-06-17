import { createAdminClient } from "@/lib/supabase/admin"
import ProductsTable from "./ProductsTable"

type ProductRow = {
  id: number
  product_key: string | null
  name_en: string | null
  category: string | null
  material: string | null
  price_display: string | null
  price_val: number | null
  rating: number | null
  in_stock: boolean | null
  stock_quantity: number | null
  low_stock_threshold: number | null
  image_url: string | null
}

export default async function ProductsPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("products")
    .select(
      "id, product_key, name_en, category, material, price_display, price_val, rating, in_stock, stock_quantity, low_stock_threshold, image_url"
    )
    .order("id")

  const rows: ProductRow[] = data ?? []

  return <ProductsTable rows={rows} />
}
