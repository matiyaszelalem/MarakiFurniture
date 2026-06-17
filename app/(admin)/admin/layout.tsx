import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { AdminShell } from "@/components/admin/AdminShell"
import { ToastProvider } from "@/components/ui/toast"

/**
 * Gated admin layout.
 *
 * Middleware already redirects logged-out users away from /admin, but this
 * layout is the authoritative gate: it confirms a valid session AND that the
 * user's profile role is 'admin'. Non-admins are bounced to /login.
 *
 * If the profile row is missing (e.g. the on_auth_user_created trigger hasn't
 * been installed yet, or the user pre-dates it), we auto-create it as a safety
 * net, then check the role.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middleware should prevent this, but defend in depth.
  if (!user) {
    redirect("/login?redirect=/admin")
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("role, email")
    .eq("id", user.id)
    .single()

  // Safety net: auto-create a member profile if the trigger missed it.
  if (!profile) {
    const admin = createAdminClient()
    await admin
      .from("profiles")
      .upsert({ id: user.id, email: user.email ?? "" })
    const { data: fresh } = await admin
      .from("profiles")
      .select("role, email")
      .eq("id", user.id)
      .single()
    profile = fresh
  }

  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) {
    redirect("/login?error=forbidden&redirect=/admin")
  }

  // Unread message count + pending order count for the sidebar badges.
  const [{ count: unreadCount }, { count: pendingOrdersCount }] = await Promise.all([
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ])

  return (
    <ToastProvider>
      <AdminShell
        email={profile.email ?? user.email ?? ""}
        role={profile.role}
        unreadCount={unreadCount ?? 0}
        pendingOrdersCount={pendingOrdersCount ?? 0}
      >
        {children}
      </AdminShell>
    </ToastProvider>
  )
}
