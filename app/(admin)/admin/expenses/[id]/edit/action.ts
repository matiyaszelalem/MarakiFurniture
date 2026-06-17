"use server"

import { updateExpense } from "../../actions"
import type { ExpenseFormState } from "@/app/(admin)/admin/expenses/constants"

export async function updateExpenseAction(
  prevState: ExpenseFormState | undefined,
  formData: FormData
): Promise<ExpenseFormState> {
  const rawId = formData.get("id")
  const id = typeof rawId === "string" ? Number(rawId) : NaN

  if (!Number.isFinite(id)) {
    return {
      ok: false,
      error: "Invalid expense id.",
    }
  }

  return updateExpense(id, prevState, formData)
}
