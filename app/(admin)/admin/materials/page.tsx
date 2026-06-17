import { createAdminClient } from "@/lib/supabase/admin"
import MaterialsTable from "./MaterialsTable"

type MaterialRow = {
  id: number
  name_en: string
  name_am: string | null
  sort_order: number
}

export default async function MaterialsPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("materials")
    .select("id, name_en, name_am, sort_order")
    .order("sort_order")

  const rows: MaterialRow[] = data ?? []

  return <MaterialsTable rows={rows} />
}
