import { notFound } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { updateExpenseAction } from "./action"
import {
  ExpenseForm,
  type ExpenseFormValues,
} from "@/components/admin/ExpenseForm"
import { PageHeader } from "@/components/admin/PageHeader"

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) notFound()

  const supabase = createAdminClient()
  const { data } = await supabase
    .from("expenses")
    .select("id, title, amount, category, expense_date, notes")
    .eq("id", numericId)
    .single()

  if (!data) notFound()

  const initial: ExpenseFormValues = {
    id: data.id,
    title: data.title ?? "",
    amount: data.amount ?? 0,
    category: data.category ?? "Other",
    expense_date: data.expense_date ?? "",
    notes: data.notes ?? "",
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Finance"
        title="Edit expense"
        description="Update this expense entry."
      />
      <ExpenseForm
        action={updateExpenseAction}
        initial={initial}
        submitLabel="Save changes"
      />
    </div>
  )
}
