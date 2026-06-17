import { createClient } from "@/lib/supabase/server"

export type ProfileRole = "super_admin" | "admin" | "member"

export interface CurrentProfile {
  id: string
  email: string | null
  role: ProfileRole
  full_name: string | null
}

/**
 * Returns the signed-in user's profile, or null if not authenticated.
 * Use inside server actions / server components to gate privileged operations.
 */
export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from("profiles")
    .select("id, email, role, full_name")
    .eq("id", user.id)
    .maybeSingle()

  if (!data) return null
  return {
    id: data.id,
    email: data.email,
    role: (data.role as ProfileRole) ?? "member",
    full_name: data.full_name ?? null,
  }
}
