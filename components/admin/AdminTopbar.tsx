"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Menu, LogOut, User, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AdminTopbarProps {
  email: string
  onOpenSidebar: () => void
  /** Flashes true briefly when realtime pushes new data. */
  live?: boolean
}

export function AdminTopbar({ email, onOpenSidebar, live }: AdminTopbarProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onClick)
    return () => document.removeEventListener("mousedown", onClick)
  }, [])

  const handleSignOut = async () => {
    const { createClient } = await import("@/lib/supabase/client")
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  const initials = email
    ? email
        .split("@")[0]
        .split(/[.\-_]/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join("")
    : "U"

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-md sm:px-6">
      {/* Mobile sidebar trigger */}
      <button
        onClick={onOpenSidebar}
        className="flex h-9 w-9 items-center justify-center rounded-[8px] text-foreground transition-colors hover:bg-muted lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>

      <div className="flex-1" />

      {/* Live indicator */}
      <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-[1.5px] text-muted-foreground sm:inline-flex">
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full transition-colors",
            live ? "bg-success animate-pulse" : "bg-muted-foreground/40"
          )}
        />
        {live ? "Live" : "Synced"}
      </span>

      {/* User menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((o) => !o)}
          className="flex items-center gap-2 rounded-[8px] border border-border bg-card py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-primary"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
            {initials}
          </span>
          <span className="hidden max-w-[180px] truncate font-sans text-[13px] font-medium text-foreground sm:inline">
            {email}
          </span>
          <ChevronDown
            size={14}
            className={cn(
              "text-muted-foreground transition-transform",
              menuOpen && "rotate-180"
            )}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-[calc(100%+8px)] w-60 overflow-hidden rounded-[10px] border border-border bg-card shadow-lg">
            <div className="border-b border-border px-4 py-3">
              <p className="truncate font-sans text-[13px] font-semibold text-foreground">
                {email}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[1.5px] text-primary">
                Administrator
              </p>
            </div>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left font-sans text-[13px] text-foreground transition-colors hover:bg-muted"
            >
              <User size={15} className="text-muted-foreground" />
              <span className="flex-1">Account</span>
            </button>
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 border-t border-border px-4 py-2.5 text-left font-sans text-[13px] text-destructive transition-colors hover:bg-destructive/5"
            >
              <LogOut size={15} />
              <span className="flex-1">Sign out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
