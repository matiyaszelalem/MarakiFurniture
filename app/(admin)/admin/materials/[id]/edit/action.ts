"use server"

import { updateMaterial } from "../../actions"
import type { MaterialFormState } from "@/app/(admin)/admin/materials/constants"

export async function updateMaterialAction(
  prevState: MaterialFormState | undefined,
  formData: FormData
): Promise<MaterialFormState> {
  const rawId = formData.get("id")
  const id = typeof rawId === "string" ? Number(rawId) : NaN

  if (!Number.isFinite(id)) {
    return {
      ok: false,
      error: "Invalid material id.",
    }
  }

  return updateMaterial(id, prevState, formData)
}
