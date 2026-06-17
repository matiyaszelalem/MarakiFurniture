"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { AdminSidebar } from "@/components/admin/AdminSidebar"
import { AdminTopbar } from "@/components/admin/AdminTopbar"
import { useAdminRealtime } from "@/lib/hooks/useAdminRealtime"

interface AdminShellProps {
  email: string
  role?: "super_admin" | "admin" | "member"
  unreadCount: number
  pendingOrdersCount: number
  children: React.ReactNode
}

export function AdminShell({
  email,
  role,
  unreadCount,
  pendingOrdersCount,
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [livePulse, setLivePulse] = useState(false)

  // Live data: any DB write to core tables triggers a server refresh so the
  // dashboard (stats, tables, badges) updates without a manual reload.
  useAdminRealtime({
    onChange: () => setLivePulse(true),
  })

  // Clear the pulse shortly after a refresh settles.
  useEffect(() => {
    if (!livePulse) return
    const t = setTimeout(() => setLivePulse(false), 1500)
    return () => clearTimeout(t)
  }, [livePulse])

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar (fixed) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <AdminSidebar
          role={role}
          unreadCount={unreadCount}
          pendingOrdersCount={pendingOrdersCount}
        />
      </aside>

      {/* Mobile sidebar (Sheet) */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 border-none p-0">
          <AdminSidebar
            role={role}
            unreadCount={unreadCount}
            pendingOrdersCount={pendingOrdersCount}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main */}
      <div className="lg:pl-64">
        <AdminTopbar
          email={email}
          live={livePulse}
          onOpenSidebar={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}


