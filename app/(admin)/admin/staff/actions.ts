"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"
import { getCurrentProfile } from "@/lib/supabase/profiles"

const roleSchema = z.enum(["super_admin", "admin", "member"])

const updateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: roleSchema,
})

/**
 * Update a user's role. Only a super_admin may change roles, and a super_admin
 * can never demote themselves or the last remaining super_admin (guardrail
 * against locking the dashboard out).
 */
export async function updateStaffRole(
  input: z.infer<typeof updateRoleSchema>
): Promise<{ ok: boolean; error?: string }> {
  const parsed = updateRoleSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: "Invalid input." }
  }

  const me = await getCurrentProfile()
  if (!me || me.role !== "super_admin") {
    return { ok: false, error: "Only super admins can manage staff roles." }
  }

  // Prevent self-demotion.
  if (parsed.data.userId === me.id) {
    return { ok: false, error: "You can't change your own role." }
  }

  const supabase = createAdminClient()

  // If demoting a super_admin, make sure at least one will remain.
  if (parsed.data.role !== "super_admin") {
    const { data: target } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", parsed.data.userId)
      .maybeSingle()

    if (target?.role === "super_admin") {
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "super_admin")

      if ((count ?? 0) <= 1) {
        return {
          ok: false,
          error: "You can't demote the last super admin.",
        }
      }
    }
  }

  const { error } = await supabase
    .from("profiles")
    .update({ role: parsed.data.role })
    .eq("id", parsed.data.userId)

  if (error) return { ok: false, error: error.message }

  revalidatePath("/admin/staff")
  revalidatePath("/admin")
  return { ok: true }
}

/**
 * Update a staff member's display name.
 */
export async function updateStaffName(
  userId: string,
  fullName: string
): Promise<{ ok: boolean; error?: string }> {
  const me = await getCurrentProfile()
  if (!me || me.role !== "super_admin") {
    return { ok: false, error: "Only super admins can edit staff." }
  }

  const trimmed = z.string().trim().max(120).safeParse(fullName)
  if (!trimmed.success) {
    return { ok: false, error: "Name is too long." }
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: trimmed.data || null })
    .eq("id", userId)

  if (error) return { ok: false, error: error.message }

  revalidatePath("/admin/staff")
  return { ok: true }
}

export { roleSchema }
