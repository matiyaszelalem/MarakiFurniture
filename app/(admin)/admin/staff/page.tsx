import { redirect } from "next/navigation"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import StaffTable from "./StaffTable"
import type { ProfileRole } from "@/lib/supabase/profiles"

type StaffRow = {
  id: string
  email: string | null
  full_name: string | null
  role: ProfileRole
  created_at: string
}

/**
 * Staff management page — only accessible to super_admin users.
 *
 * The layout already gates /admin to admin+super_admin, but this page adds
 * an extra guard: non-super_admin viewers are bounced to the dashboard.
 */
export default async function StaffPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?redirect=/admin/staff")

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle()

  // Extra gate: only super_admin may view /admin/staff.
  if (!profile || profile.role !== "super_admin") {
    redirect("/admin")
  }

  // Fetch all profiles, ordered by role (super_admin first) then email.
  const { data } = await admin
    .from("profiles")
    .select("id, email, full_name, role, created_at")
    .order("created_at", { ascending: false })

  // Sort so super_admin > admin > member.
  const roleRank: Record<string, number> = { super_admin: 2, admin: 1, member: 0 }
  const sorted = ((data as StaffRow[] | null) ?? []).sort(
    (a, b) => (roleRank[b.role] ?? 0) - (roleRank[a.role] ?? 0)
  )

  return <StaffTable rows={sorted} currentUserId={user.id} />
}
