"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useActionState } from "react"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import type { ExpenseFormState } from "@/app/(admin)/admin/expenses/constants"
import { EXPENSE_CATEGORIES } from "@/app/(admin)/admin/expenses/constants"
import { useToast } from "@/components/ui/toast"
import { Field, inputCls, Select } from "@/components/admin/form-fields"

export interface ExpenseFormValues {
  id?: number
  title: string
  amount: number
  category: string
  expense_date: string
  notes?: string
}

interface ExpenseFormProps {
  action: (
    prevState: ExpenseFormState | undefined,
    formData: FormData
  ) => Promise<ExpenseFormState>
  initial?: ExpenseFormValues
  submitLabel: string
}

export function ExpenseForm({
  action,
  initial,
  submitLabel,
}: ExpenseFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const { toast } = useToast()

  useEffect(() => {
    if (!state) return
    if (state.ok) {
      toast({ title: "Saved", description: "Expense was saved successfully." })
    } else if (state.error) {
      toast({
        title: "Couldn't save",
        description: state.error,
        variant: "error",
      })
    }
  }, [state, toast])

  const fieldError = (name: string) => state?.fieldErrors?.[name]

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <Link
        href="/admin/expenses"
        className="inline-flex w-fit items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Back to expenses
      </Link>

      {initial?.id != null && <input type="hidden" name="id" value={initial.id} />}

      <div className="card-base grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
        <Field label="Title" error={fieldError("title")} required>
          <input
            name="title"
            defaultValue={initial?.title}
            required
            placeholder="Wanza wood purchase"
            className={inputCls(!!fieldError("title"))}
          />
        </Field>

        <Field label="Category" error={fieldError("category")} required>
          <Select
            name="category"
            defaultValue={initial?.category ?? ""}
            error={!!fieldError("category")}
          >
            <option value="" disabled>
              Select…
            </option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Amount (ETB)"
          error={fieldError("amount")}
          required
          hint="Whole number, no commas"
        >
          <input
            name="amount"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.amount ?? 0}
            required
            placeholder="5000"
            className={inputCls(!!fieldError("amount"))}
          />
        </Field>

        <Field label="Date" error={fieldError("expense_date")} required>
          <input
            name="expense_date"
            type="date"
            defaultValue={initial?.expense_date ?? new Date().toISOString().split("T")[0]}
            required
            className={inputCls(!!fieldError("expense_date"))}
          />
        </Field>
      </div>

      <div className="card-base p-6">
        <Field label="Notes (optional)" error={fieldError("notes")}>
          <textarea
            name="notes"
            defaultValue={initial?.notes}
            rows={3}
            placeholder="Additional details about this expense…"
            className="w-full rounded-[8px] border bg-background px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12 resize-none"
          />
        </Field>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Link href="/admin/expenses" className="btn-ghost px-5 py-2.5 text-[14px]">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="btn-primary px-6 py-2.5 text-[14px] disabled:opacity-80"
        >
          {pending ? (
            <>
              <Loader2 size={16} className="mr-2 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save size={16} className="mr-1.5" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  )
}
