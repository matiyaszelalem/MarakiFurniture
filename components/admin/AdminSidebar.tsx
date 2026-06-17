"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSearchParams } from "next/navigation"
import { adminNav, canSee, type AdminRole } from "@/components/admin/nav"
import { SidebarLink } from "@/components/admin/SidebarLink"
import { cn } from "@/lib/utils"

interface AdminSidebarProps {
  unreadCount: number
  pendingOrdersCount: number
  role?: AdminRole
  onNavigate?: () => void
}

/* ── Maraki brand lockup (matches the storefront Navbar logo) ── */
function AdminLogo() {
  return (
    <div className="flex flex-col leading-none">
      <span className="font-display text-[20px] font-bold tracking-[-0.5px] text-white">
        Maraki<span className="text-primary">Furniture</span>
      </span>
      <span className="mt-1 font-mono text-[9px] uppercase tracking-[2.5px] text-white/40">
        Admin Dashboard
      </span>
    </div>
  )
}

export function AdminSidebar({
  unreadCount,
  pendingOrdersCount,
  role,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin"
    return pathname === href || pathname.startsWith(href + "/")
  }

  // Include search params so links re-render after navigation queries.
  const linkKey = (href: string) => `${href}?${searchParams.toString()}`

  const visibleNav = adminNav.filter((item) => canSee(item, role))

  const badgeFor = (key?: "unread" | "pendingOrders") => {
    if (key === "unread") return unreadCount
    if (key === "pendingOrders") return pendingOrdersCount
    return undefined
  }

  return (
    <div className="flex h-full flex-col bg-ink">
      {/* Brand */}
      <div className="flex h-16 items-center border-b border-ink-border px-6">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center"
        >
          <AdminLogo />
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="mb-2 px-3 font-mono text-[9px] uppercase tracking-[3px] text-white/30">
          Manage
        </p>
        {visibleNav.map((item) => (
          <SidebarLink
            key={linkKey(item.href)}
            href={item.href}
            label={item.label}
            icon={item.icon}
            active={isActive(item.href)}
            badge={badgeFor(item.badgeKey)}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-ink-border p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-[8px] px-3 py-2.5 font-sans text-[13px] text-white/60 transition-colors",
            "hover:bg-ink-soft hover:text-primary"
          )}
        >
          <span className="flex-1">View storefront →</span>
        </Link>
      </div>
    </div>
  )
}
