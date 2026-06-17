import { createAdminClient } from "@/lib/supabase/admin"
import ExpensesTable from "./ExpensesTable"

type ExpenseRow = {
  id: number
  title: string
  amount: number
  category: string
  expense_date: string
  notes: string | null
  created_at: string
}

export default async function ExpensesPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("expenses")
    .select("id, title, amount, category, expense_date, notes, created_at")
    .order("expense_date", { ascending: false })

  const rows: ExpenseRow[] = data ?? []

  return <ExpensesTable rows={rows} />
}
