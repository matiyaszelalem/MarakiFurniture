"use client"

import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarLinkProps {
  href: string
  label: string
  icon: LucideIcon
  active: boolean
  badge?: number
  onNavigate?: () => void
}

export function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
  badge,
  onNavigate,
}: SidebarLinkProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group flex items-center gap-3 rounded-[8px] px-3 py-2.5 font-sans text-[14px] font-medium transition-all duration-200",
        active
          ? "bg-primary text-primary-foreground shadow-glow"
          : "text-white/70 hover:bg-ink-soft hover:text-white"
      )}
    >
      <Icon
        size={17}
        className={cn(
          "shrink-0 transition-colors",
          active
            ? "text-primary-foreground"
            : "text-white/50 group-hover:text-primary"
        )}
      />
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span
          className={cn(
            "inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-bold",
            active
              ? "bg-primary-foreground text-primary"
              : "bg-primary text-primary-foreground"
          )}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  )
}
