import { notFound } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { updateMaterialAction } from "./action"
import {
  MaterialForm,
  type MaterialFormValues,
} from "@/components/admin/MaterialForm"
import { PageHeader } from "@/components/admin/PageHeader"

export default async function EditMaterialPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) notFound()

  const supabase = createAdminClient()
  const { data } = await supabase
    .from("materials")
    .select("id, name_en, name_am, sort_order")
    .eq("id", numericId)
    .single()

  if (!data) notFound()

  const initial: MaterialFormValues = {
    id: data.id,
    name_en: data.name_en ?? "",
    name_am: data.name_am ?? "",
    sort_order: data.sort_order ?? 0,
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Taxonomy"
        title="Edit material"
        description="Update this wood material."
      />
      <MaterialForm
        action={updateMaterialAction}
        initial={initial}
        submitLabel="Save changes"
      />
    </div>
  )
}
