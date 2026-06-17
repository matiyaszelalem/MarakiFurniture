"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useActionState } from "react"
import { ArrowLeft, Loader2, Save } from "lucide-react"
import type { CategoryFormState } from "@/app/(admin)/admin/categories/constants"
import { useToast } from "@/components/ui/toast"
import { Field, inputCls } from "@/components/admin/form-fields"

export interface CategoryFormValues {
  id?: number
  name_en: string
  name_am?: string
  sort_order: number
}

interface CategoryFormProps {
  action: (
    prevState: CategoryFormState | undefined,
    formData: FormData
  ) => Promise<CategoryFormState>
  initial?: CategoryFormValues
  submitLabel: string
}

export function CategoryForm({
  action,
  initial,
  submitLabel,
}: CategoryFormProps) {
  const [state, formAction, pending] = useActionState(action, undefined)
  const { toast } = useToast()

  useEffect(() => {
    if (!state) return
    if (state.ok) {
      toast({ title: "Saved", description: "Category was saved successfully." })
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
        href="/admin/categories"
        className="inline-flex w-fit items-center gap-1.5 font-sans text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={15} />
        Back to categories
      </Link>

      {initial?.id != null && <input type="hidden" name="id" value={initial.id} />}

      <div className="card-base grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
        <Field label="English name" error={fieldError("name_en")} required>
          <input
            name="name_en"
            defaultValue={initial?.name_en}
            required
            placeholder="Living Room"
            className={inputCls(!!fieldError("name_en"))}
          />
        </Field>

        <Field label="Amharic name (optional)" error={fieldError("name_am")}>
          <input
            name="name_am"
            defaultValue={initial?.name_am}
            placeholder="የመጠለያ ክፍል"
            className={inputCls(false)}
          />
        </Field>

        <Field
          label="Sort order"
          error={fieldError("sort_order")}
          hint="Lower values appear first"
        >
          <input
            name="sort_order"
            type="number"
            min={0}
            step={1}
            defaultValue={initial?.sort_order ?? 0}
            placeholder="0"
            className={inputCls(false)}
          />
        </Field>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Link href="/admin/categories" className="btn-ghost px-5 py-2.5 text-[14px]">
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
