import { createAdminClient } from "@/lib/supabase/admin"
import CategoriesTable from "./CategoriesTable"

type CategoryRow = {
  id: number
  name_en: string
  name_am: string | null
  sort_order: number
}

export default async function CategoriesPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("categories")
    .select("id, name_en, name_am, sort_order")
    .order("sort_order")

  const rows: CategoryRow[] = data ?? []

  return <CategoriesTable rows={rows} />
}
