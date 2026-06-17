"use server"

import { updateProduct } from "../../actions"
import type { ProductFormState } from "@/app/(admin)/admin/products/constants"

export async function updateProductAction(
  prevState: ProductFormState | undefined,
  formData: FormData
): Promise<ProductFormState> {
  const rawId = formData.get("id")
  const id = typeof rawId === "string" ? Number(rawId) : NaN

  if (!Number.isFinite(id)) {
    return {
      ok: false,
      error: "Invalid product id.",
    }
  }

  return updateProduct(id, prevState, formData)
}


