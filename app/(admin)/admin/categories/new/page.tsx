import { createCategory } from "../actions"
import { CategoryForm } from "@/components/admin/CategoryForm"
import { PageHeader } from "@/components/admin/PageHeader"

export default function NewCategoryPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Taxonomy"
        title="Add category"
        description="Create a new product category."
      />
      <CategoryForm action={createCategory} submitLabel="Create category" />
    </div>
  )
}
