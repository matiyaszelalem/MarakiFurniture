"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import type { MaterialFormState } from "./constants"

const materialSchema = z.object({
  name_en: z.string().min(1, "English name is required").max(80),
  name_am: z.string().max(80).optional().or(z.literal("")),
  sort_order: z.coerce.number().int().min(0).optional().default(0),
})

function parseForm(formData: FormData) {
  return materialSchema.safeParse({
    name_en: formData.get("name_en"),
    name_am: formData.get("name_am"),
    sort_order: formData.get("sort_order"),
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

export async function createMaterial(
  prevState: MaterialFormState | undefined,
  formData: FormData
): Promise<MaterialFormState> {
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
  const { error } = await supabase.from("materials").insert({
    name_en: v.name_en,
    name_am: v.name_am || null,
    sort_order: v.sort_order ?? 0,
  })

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "This material name already exists.",
        fieldErrors: { name_en: "A material with this name already exists." },
      }
    }
    return { ok: false, error: error.message }
  }

  revalidatePath("/admin/materials")
  revalidatePath("/admin")
  redirect("/admin/materials")
}

export async function updateMaterial(
  id: number,
  prevState: MaterialFormState | undefined,
  formData: FormData
): Promise<MaterialFormState> {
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
    .from("materials")
    .update({
      name_en: v.name_en,
      name_am: v.name_am || null,
      sort_order: v.sort_order ?? 0,
    })
    .eq("id", id)

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "This material name already exists.",
        fieldErrors: { name_en: "A material with this name already exists." },
      }
    }
    return { ok: false, error: error.message }
  }

  revalidatePath("/admin/materials")
  revalidatePath(`/admin/materials/${id}/edit`)
  revalidatePath("/admin")
  redirect("/admin/materials")
}

export async function deleteMaterial(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()

  // Check if any products reference this material.
  const { data: material } = await supabase
    .from("materials")
    .select("name_en")
    .eq("id", id)
    .single()

  if (material) {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("material", material.name_en)
    if (count && count > 0) {
      return {
        ok: false,
        error: `Cannot delete: ${count} product(s) use this material. Remove or reassign them first.`,
      }
    }
  }

  const { error } = await supabase.from("materials").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/materials")
  revalidatePath("/admin")
  return { ok: true }
}
