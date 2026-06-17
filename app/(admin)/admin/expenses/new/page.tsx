import { createExpense } from "../actions"
import { ExpenseForm } from "@/components/admin/ExpenseForm"
import { PageHeader } from "@/components/admin/PageHeader"

export default function NewExpensePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Finance"
        title="Add expense"
        description="Log a new business expense."
      />
      <ExpenseForm action={createExpense} submitLabel="Add expense" />
    </div>
  )
}
