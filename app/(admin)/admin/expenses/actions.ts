"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import type { ExpenseFormState } from "./constants"

const expenseSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  amount: z.coerce
    .number()
    .int({ message: "Amount must be a whole number" })
    .min(0, "Amount cannot be negative"),
  category: z.string().min(1, "Select a category").max(80),
  expense_date: z.string().min(1, "Date is required"),
  notes: z.string().max(500).optional().or(z.literal("")),
})

function parseForm(formData: FormData) {
  return expenseSchema.safeParse({
    title: formData.get("title"),
    amount: formData.get("amount"),
    category: formData.get("category"),
    expense_date: formData.get("expense_date"),
    notes: formData.get("notes"),
  })
}

function toFieldErrors(issues: z.ZodIssue[]): Record<string, string> {
  const fieldErrors: Record<string, string> = {}
  for (const issue of issues) {
    const key = issue.path[0]?.toString()
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return fieldErrors
}


export async function createExpense(
  prevState: ExpenseFormState | undefined,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = parseForm(formData)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    }
  }

  const v = parsed.data
  const supabase = createAdminClient()
  const { error } = await supabase.from("expenses").insert({
    title: v.title,
    amount: v.amount,
    category: v.category,
    expense_date: v.expense_date,
    notes: v.notes || null,
  })

  if (error) return { ok: false, error: error.message }

  revalidatePath("/admin/expenses")
  revalidatePath("/admin")
  redirect("/admin/expenses")
}

export async function updateExpense(
  id: number,
  prevState: ExpenseFormState | undefined,
  formData: FormData
): Promise<ExpenseFormState> {
  const parsed = parseForm(formData)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: toFieldErrors(parsed.error.issues),
    }
  }

  const v = parsed.data
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("expenses")
    .update({
      title: v.title,
      amount: v.amount,
      category: v.category,
      expense_date: v.expense_date,
      notes: v.notes || null,
    })
    .eq("id", id)

  if (error) return { ok: false, error: error.message }

  revalidatePath("/admin/expenses")
  revalidatePath(`/admin/expenses/${id}/edit`)
  revalidatePath("/admin")
  redirect("/admin/expenses")
}

export async function deleteExpense(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase.from("expenses").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/expenses")
  revalidatePath("/admin")
  return { ok: true }
}
