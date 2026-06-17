"use server"

import { updateCategory } from "../../actions"
import type { CategoryFormState } from "@/app/(admin)/admin/categories/constants"

export async function updateCategoryAction(
  prevState: CategoryFormState | undefined,
  formData: FormData
): Promise<CategoryFormState> {
  const rawId = formData.get("id")
  const id = typeof rawId === "string" ? Number(rawId) : NaN

  if (!Number.isFinite(id)) {
    return {
      ok: false,
      error: "Invalid category id.",
    }
  }

  return updateCategory(id, prevState, formData)
}
