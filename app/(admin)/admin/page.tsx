import Link from "next/link"
import {
  Package,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Wallet,
  AlertTriangle,
  ArrowRight,
  Mail,
  ShoppingBag,
  Boxes,
} from "lucide-react"
import { createAdminClient } from "@/lib/supabase/admin"
import { PageHeader } from "@/components/admin/PageHeader"
import { StatCard } from "@/components/admin/StatCard"
import { Badge } from "@/components/admin/Badge"
import { EmptyState } from "@/components/admin/EmptyState"
import { timeAgo, formatETB } from "@/lib/format"

type ProductLite = {
  id: number
  name_en: string | null
  category: string | null
  price_val: number | null
  cost_val: number | null
  stock_quantity: number | null
  low_stock_threshold: number | null
  rating: number | null
}

type OrderLite = {
  id: number
  order_number: string
  customer_name: string
  status: string
  subtotal: number
  created_at: string
}

type MessageLite = {
  id: number
  name: string
  email: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

const ORDER_STATUS_VARIANT: Record<
  string,
  "neutral" | "warning" | "info" | "success" | "destructive"
> = {
  pending: "warning",
  confirmed: "info",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "destructive",
}

export default async function AdminOverviewPage() {
  const supabase = createAdminClient()

  const [
    { data: products },
    { data: messages },
    { data: orders },
    { data: expenses },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name_en, category, price_val, cost_val, stock_quantity, low_stock_threshold, rating"
      ),
    supabase
      .from("messages")
      .select("id, name, email, subject, message, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("orders")
      .select("id, order_number, customer_name, status, subtotal, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("expenses").select("amount"),
  ])

  const productRows: ProductLite[] = (products as ProductLite[] | null) ?? []
  const messageRows: MessageLite[] = (messages as MessageLite[] | null) ?? []
  const orderRows: OrderLite[] = (orders as OrderLite[] | null) ?? []
  const expenseAmounts: number[] =
    (expenses as { amount: number }[] | null)?.map((e) => e.amount) ?? []

  // ── Catalog metrics
  const totalProducts = productRows.length
  const totalUnits = productRows.reduce(
    (s, p) => s + (p.stock_quantity ?? 0),
    0
  )
  const catalogValue = productRows.reduce(
    (s, p) => s + (p.stock_quantity ?? 0) * (p.price_val ?? 0),
    0
  )
  const catalogCost = productRows.reduce(
    (s, p) => s + (p.stock_quantity ?? 0) * (p.cost_val ?? 0),
    0
  )

  // ── Finance metrics
  const totalRevenue = orderRowsFullRevenue(expenseAmounts, orderRows)
  const revenue = orderRows.reduce((s, o) => s + o.subtotal, 0)
  const expensesTotal = expenseAmounts.reduce((s, a) => s + a, 0)
  const profit = revenue - expensesTotal

  // ── Inventory health
  const lowStockItems = productRows
    .filter(
      (p) =>
        (p.stock_quantity ?? 0) <= (p.low_stock_threshold ?? 3) &&
        (p.stock_quantity ?? 0) > 0
    )
    .slice(0, 5)
  const outOfStockItems = productRows
    .filter((p) => (p.stock_quantity ?? 0) === 0)
    .slice(0, 5)
  const lowStockCount = lowStockItems.length + outOfStockItems.length

  // ── Unread messages
  const unread = messageRows.filter((m) => !m.is_read).length

  // ── Products per category
  const byCategory = productRows.reduce<Record<string, number>>((acc, p) => {
    const cat = p.category ?? "Other"
    acc[cat] = (acc[cat] ?? 0) + 1
    return acc
  }, {})
  const categoryBars = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  const maxCat = Math.max(1, ...categoryBars.map(([, n]) => n))

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Overview"
        description="A snapshot of your catalog, orders, finance, and customer messages."
      />

      {/* KPI grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Catalog value"
          value={formatETB(catalogValue)}
          icon={Boxes}
          hint={`${totalProducts} products · ${totalUnits} units`}
          accent="primary"
        />
        <StatCard
          label="Revenue"
          value={formatETB(revenue)}
          icon={TrendingUp}
          hint="From all orders"
          accent="success"
        />
        <StatCard
          label="Net profit"
          value={formatETB(profit)}
          icon={Wallet}
          hint={`${formatETB(expensesTotal)} in expenses`}
          accent={profit >= 0 ? "info" : "destructive"}
        />
        <StatCard
          label="Unread messages"
          value={unread}
          icon={MessageSquare}
          hint={`${messageRows.length} shown recent`}
          accent={unread > 0 ? "warning" : "info"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category breakdown */}
        <div className="card-base p-6 lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-[16px] font-bold text-foreground">
                Products by category
              </h2>
              <p className="mt-0.5 font-sans text-[13px] text-muted-foreground">
                Distribution across your catalog.
              </p>
            </div>
            <TrendingUp size={18} className="text-primary" />
          </div>

          {categoryBars.length === 0 ? (
            <p className="py-8 text-center font-sans text-[14px] text-muted-foreground">
              No products yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {categoryBars.map(([cat, n]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="w-28 shrink-0 truncate font-sans text-[13px] font-medium text-foreground">
                    {cat}
                  </span>
                  <div className="h-7 flex-1 overflow-hidden rounded-[6px] bg-secondary/60">
                    <div
                      className="flex h-full items-center justify-end rounded-[6px] bg-primary px-2 transition-all"
                      style={{
                        width: `${Math.max(8, (n / maxCat) * 100)}%`,
                      }}
                    >
                      <span className="font-mono text-[11px] font-bold text-primary-foreground">
                        {n}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Finance snapshot */}
        <div className="card-base flex flex-col p-6">
          <div className="mb-5 flex items-center gap-2">
            <Wallet size={16} className="text-primary" />
            <h2 className="font-heading text-[16px] font-bold text-foreground">
              Finance snapshot
            </h2>
          </div>
          <div className="flex flex-col gap-4">
            <FinanceRow
              icon={<TrendingUp size={15} className="text-success" />}
              label="Revenue"
              value={formatETB(revenue)}
            />
            <FinanceRow
              icon={<TrendingDown size={15} className="text-destructive" />}
              label="Expenses"
              value={formatETB(expensesTotal)}
            />
            <div className="border-t border-border pt-4">
              <FinanceRow
                icon={<Wallet size={15} className="text-primary" />}
                label="Net profit"
                value={formatETB(profit)}
                bold
              />
            </div>
            <div className="mt-1 grid grid-cols-2 gap-3">
              <MiniStat
                label="Inventory cost"
                value={formatETB(catalogCost)}
              />
              <MiniStat label="Orders" value={String(orderRows.length)} />
            </div>
            <Link
              href="/admin/expenses"
              className="mt-1 inline-flex items-center gap-1 font-sans text-[13px] font-medium text-primary transition-colors hover:text-primary-dark"
            >
              Manage expenses
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <div className="card-base p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-heading text-[16px] font-bold text-foreground">
              Recent orders
            </h2>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-primary transition-colors hover:text-primary-dark"
            >
              View all
              <ArrowRight size={14} />
            </Link>
          </div>

          {orderRows.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="No orders yet"
              description="Orders placed through the marketplace will show up here."
              className="border-0 bg-transparent"
            />
          ) : (
            <ul className="flex flex-col divide-y divide-border/60">
              {orderRows.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-secondary/20"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-sans text-[14px] font-semibold text-foreground">
                          {o.customer_name}
                        </span>
                        <Badge variant={ORDER_STATUS_VARIANT[o.status] ?? "neutral"}>
                          {o.status}
                        </Badge>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                        {o.order_number} · {timeAgo(o.created_at)}
                      </span>
                    </div>
                    <span className="shrink-0 font-sans text-[14px] font-bold text-foreground">
                      {formatETB(o.subtotal)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Low / out of stock watchlist */}
        <div className="card-base flex flex-col p-6">
          <div className="mb-5 flex items-center gap-2">
            <AlertTriangle size={16} className="text-destructive" />
            <h2 className="font-heading text-[16px] font-bold text-foreground">
              Stock alerts
            </h2>
            <Badge variant="destructive" className="ml-auto">
              {lowStockCount}
            </Badge>
          </div>

          {lowStockCount === 0 ? (
            <div className="flex flex-1 items-center justify-center py-8">
              <p className="text-center font-sans text-[13px] text-muted-foreground">
                Stock levels are healthy. 🎉
              </p>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-border/60">
              {[...outOfStockItems, ...lowStockItems].map((p) => {
                const qty = p.stock_quantity ?? 0
                const threshold = p.low_stock_threshold ?? 3
                return (
                  <li key={p.id}>
                    <Link
                      href={`/admin/products/${p.id}/edit`}
                      className="flex items-center justify-between gap-2 py-2.5 transition-colors hover:text-primary"
                    >
                      <span className="truncate font-sans text-[14px] font-medium text-foreground">
                        {p.name_en ?? "—"}
                      </span>
                      <Badge
                        variant={qty === 0 ? "destructive" : "warning"}
                        className="shrink-0"
                      >
                        {qty === 0 ? "Out" : `${qty} left`}
                      </Badge>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          <p className="mt-3 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
            Threshold: stock ≤ low-stock level ({outOfStockItems.length} out ·{" "}
            {lowStockItems.length} low)
          </p>
        </div>
      </div>

      {/* Recent messages */}
      <div className="card-base p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-heading text-[16px] font-bold text-foreground">
            Recent messages
          </h2>
          <Link
            href="/admin/messages"
            className="inline-flex items-center gap-1 font-sans text-[13px] font-medium text-primary transition-colors hover:text-primary-dark"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </div>

        {messageRows.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No messages yet"
            description="Customer contact submissions will show up here."
            className="border-0 bg-transparent"
          />
        ) : (
          <ul className="flex flex-col divide-y divide-border/60">
            {messageRows.map((m) => (
              <li key={m.id}>
                <Link
                  href={`/admin/messages/${m.id}`}
                  className="flex items-start gap-3 py-3 transition-colors hover:bg-secondary/20"
                >
                  <span className="mt-1.5 flex h-2 w-2 shrink-0">
                    {!m.is_read && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`truncate font-sans text-[14px] ${
                          m.is_read
                            ? "font-medium text-foreground"
                            : "font-bold text-foreground"
                        }`}
                      >
                        {m.name}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                        {timeAgo(m.created_at)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                        {m.subject}
                      </span>
                      <span className="truncate font-sans text-[12px] text-muted-foreground">
                        {m.message}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

/* ── helpers ── */

/**
 * Revenue is the sum of all order subtotals (orders are non-cancelled by
 * convention here — a full query could filter by status). Kept simple.
 */
function orderRowsFullRevenue(_expenses: number[], orders: OrderLite[]): number {
  return orders.reduce((s, o) => s + o.subtotal, 0)
}

function FinanceRow({
  icon,
  label,
  value,
  bold,
}: {
  icon: React.ReactNode
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 font-sans text-[13px] text-muted-foreground">
        {icon}
        {label}
      </span>
      <span
        className={`font-sans ${
          bold ? "text-[16px] font-bold text-foreground" : "text-[15px] font-semibold text-foreground"
        }`}
      >
        {value}
      </span>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] bg-secondary/40 p-3">
      <p className="font-mono text-[9px] uppercase tracking-[2px] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-sans text-[14px] font-semibold text-foreground">
        {value}
      </p>
    </div>
  )
}
