import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Receipt,
  Tag,
  Layers,
  MessageSquare,
  Users,
  type LucideIcon,
} from "lucide-react"

export type AdminRole = "super_admin" | "admin" | "member"

export interface AdminNavItem {
  label: string
  href: string
  icon: LucideIcon
  /** key used to look up a count badge */
  badgeKey?: "unread" | "pendingOrders"
  /** Only show this item for roles at or above the given level. */
  minRole?: AdminRole
}

/** Higher index = more privileged. Used to filter nav by the viewer's role. */
const ROLE_RANK: Record<AdminRole, number> = {
  member: 0,
  admin: 1,
  super_admin: 2,
}

export function canSee(item: AdminNavItem, role?: AdminRole): boolean {
  if (!item.minRole) return true
  const viewerRank = ROLE_RANK[role ?? "admin"] ?? 1
  return viewerRank >= ROLE_RANK[item.minRole]
}

export const adminNav: AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart, badgeKey: "pendingOrders" },
  { label: "Expenses", href: "/admin/expenses", icon: Receipt },
  { label: "Categories", href: "/admin/categories", icon: Tag },
  { label: "Materials", href: "/admin/materials", icon: Layers },
  { label: "Messages", href: "/admin/messages", icon: MessageSquare, badgeKey: "unread" },
  { label: "Staff", href: "/admin/staff", icon: Users, minRole: "super_admin" },
]

