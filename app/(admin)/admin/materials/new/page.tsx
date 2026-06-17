import { createMaterial } from "../actions"
import { MaterialForm } from "@/components/admin/MaterialForm"
import { PageHeader } from "@/components/admin/PageHeader"

export default function NewMaterialPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Taxonomy"
        title="Add material"
        description="Create a new wood material."
      />
      <MaterialForm action={createMaterial} submitLabel="Create material" />
    </div>
  )
}
