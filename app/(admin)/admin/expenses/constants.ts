export const EXPENSE_CATEGORIES = [
  "Materials",
  "Labor",
  "Rent",
  "Utilities",
  "Marketing",
  "Shipping",
  "Other",
] as const

export type ExpenseFormState = {
  ok: boolean
  error?: string
  fieldErrors?: Record<string, string>
}
