"use client"

import { useState } from "react"
import { Shield, ShieldCheck, User, Loader2 } from "lucide-react"
import { Badge } from "@/components/admin/Badge"
import { PageHeader } from "@/components/admin/PageHeader"
import { ConfirmDelete } from "@/components/admin/ConfirmDelete"
import { useToast } from "@/components/ui/toast"
import { updateStaffRole, updateStaffName } from "./actions"
import type { ProfileRole } from "@/lib/supabase/profiles"
import { cn } from "@/lib/utils"
import { timeAgo } from "@/lib/format"

type StaffRow = {
  id: string
  email: string | null
  full_name: string | null
  role: ProfileRole
  created_at: string
}

const ROLE_CONFIG: Record<
  ProfileRole,
  {
    label: string
    variant: "neutral" | "warning" | "info" | "success" | "destructive"
    icon: typeof Shield
  }
> = {
  super_admin: { label: "Super Admin", variant: "destructive", icon: ShieldCheck },
  admin: { label: "Admin", variant: "info", icon: Shield },
  member: { label: "Member", variant: "neutral", icon: User },
}

const ALL_ROLES: ProfileRole[] = ["super_admin", "admin", "member"]

export default function StaffTable({
  rows,
  currentUserId,
}: {
  rows: StaffRow[]
  currentUserId: string
}) {
  const { toast } = useToast()

  // Track pending role changes per-row (optimistic label, but action-driven).
  const [changingId, setChangingId] = useState<string | null>(null)

  const handleRoleChange = async (userId: string, newRole: ProfileRole) => {
    setChangingId(userId)
    try {
      const res = await updateStaffRole({ userId, role: newRole })
      if (res.ok) {
        toast({ title: "Role updated", description: `${newRole.replace("_", " ")}` })
      } else {
        toast({ title: "Update failed", description: res.error, variant: "error" })
      }
    } finally {
      setChangingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Team"
        title="Staff Management"
        description="Manage roles and permissions for your team. Only super admins can access this page."
      />

      <div className="overflow-hidden rounded-[14px] border border-border">
        {/* Desktop table */}
        <div className="hidden md:block">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary/30">
                <th className="px-5 py-3 text-left font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                  Member
                </th>
                <th className="px-5 py-3 text-left font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                  Role
                </th>
                <th className="px-5 py-3 text-left font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                  Joined
                </th>
                <th className="px-5 py-3 text-right font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-border/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[13px] font-bold text-primary">
                        {(row.full_name || row.email || "?")[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-sans text-[14px] font-semibold text-foreground">
                          {row.full_name || row.email || "—"}
                          {row.id === currentUserId && (
                            <span className="ml-1.5 text-[11px] font-normal text-primary">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          {row.email ?? "—"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={ROLE_CONFIG[row.role].variant}>
                      {ROLE_CONFIG[row.role].label}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-sans text-[13px] text-muted-foreground">
                    {timeAgo(row.created_at)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      {row.id !== currentUserId && (
                        <select
                          value={row.role}
                          onChange={(e) =>
                            handleRoleChange(row.id, e.target.value as ProfileRole)
                          }
                          disabled={changingId === row.id}
                          className={cn(
                            "h-[32px] appearance-none rounded-[6px] border border-border bg-background px-2.5 pr-7 font-sans text-[12px] text-foreground",
                            "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                          )}
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {ROLE_CONFIG[r].label}
                            </option>
                          ))}
                        </select>
                      )}
                      {changingId === row.id && (
                        <Loader2 size={14} className="animate-spin text-primary" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="flex flex-col divide-y divide-border/60 md:hidden">
          {rows.map((row) => (
            <div key={row.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[13px] font-bold text-primary">
                  {(row.full_name || row.email || "?")[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-[14px] font-semibold text-foreground">
                    {row.full_name || row.email || "—"}
                    {row.id === currentUserId && (
                      <span className="ml-1.5 text-[11px] font-normal text-primary">
                        (you)
                      </span>
                    )}
                  </p>
                  <p className="truncate font-mono text-[11px] text-muted-foreground">
                    {row.email ?? "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant={ROLE_CONFIG[row.role].variant}>
                    {ROLE_CONFIG[row.role].label}
                  </Badge>
                  <span className="font-sans text-[12px] text-muted-foreground">
                    {timeAgo(row.created_at)}
                  </span>
                </div>
                {row.id !== currentUserId && (
                  <select
                    value={row.role}
                    onChange={(e) =>
                      handleRoleChange(row.id, e.target.value as ProfileRole)
                    }
                    disabled={changingId === row.id}
                    className={cn(
                      "h-[32px] appearance-none rounded-[6px] border border-border bg-background px-2.5 pr-7 font-sans text-[12px] text-foreground",
                      "focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
                    )}
                  >
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_CONFIG[r].label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>

        {rows.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Shield size={32} className="mb-3 text-muted-foreground" />
            <p className="font-sans text-[14px] text-muted-foreground">
              No staff members found.
            </p>
          </div>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-[8px] border border-border bg-secondary/20 px-4 py-3">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
        <p className="font-sans text-[13px] text-muted-foreground leading-relaxed">
          <strong className="text-foreground">Role hierarchy:</strong>{" "}
          <span className="inline-flex items-center gap-1">
            <Badge variant="destructive" className="text-[10px] py-0">Super Admin</Badge>
          </span>
          {" "}&gt;{" "}
          <span className="inline-flex items-center gap-1">
            <Badge variant="info" className="text-[10px] py-0">Admin</Badge>
          </span>
          {" "}&gt;{" "}
          <span className="inline-flex items-center gap-1">
            <Badge variant="neutral" className="text-[10px] py-0">Member</Badge>
          </span>
          {" "}.
          Super admins have full access including staff management. Admins can manage catalog, orders, and messages. Members are storefront-only.
        </p>
      </div>
    </div>
  )
}
