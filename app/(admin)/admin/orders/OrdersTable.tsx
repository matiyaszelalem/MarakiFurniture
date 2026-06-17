"use client"

import Link from "next/link"
import { ShoppingCart, Pencil, Eye } from "lucide-react"
import { useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable"
import { Badge } from "@/components/admin/Badge"
import { PageHeader } from "@/components/admin/PageHeader"
import { formatETB, timeAgo } from "@/lib/format"

const STATUS_VARIANT: Record<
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

type OrderRow = {
  id: number
  order_number: string
  customer_name: string
  customer_email: string
  status: string
  payment_status: string
  subtotal: number
  created_at: string
}

export default function OrdersTable({ rows }: { rows: OrderRow[] }) {
  const columns: DataTableColumn<OrderRow>[] = useMemo(
    () => [
      {
        header: "Order",
        sortKey: "order_number",
        cell: (row) => (
          <div className="flex flex-col">
            <span className="font-mono text-[13px] font-semibold text-foreground">
              {row.order_number}
            </span>
            <span className="font-sans text-[12px] text-muted-foreground truncate max-w-[200px]">
              {row.customer_email}
            </span>
          </div>
        ),
      },
      {
        header: "Customer",
        sortKey: "customer_name",
        cell: (row) => (
          <span className="font-sans text-[14px] font-medium text-foreground">
            {row.customer_name}
          </span>
        ),
      },
      {
        header: "Total",
        sortKey: "subtotal",
        cell: (row) => (
          <span className="font-sans text-[14px] font-semibold text-foreground">
            {formatETB(row.subtotal)}
          </span>
        ),
      },
      {
        header: "Status",
        sortKey: "status",
        hideOnMobile: true,
        cell: (row) => (
          <Badge variant={STATUS_VARIANT[row.status] ?? "neutral"}>
            {row.status}
          </Badge>
        ),
      },
      {
        header: "Date",
        sortKey: "created_at",
        hideOnMobile: true,
        cell: (row) => (
          <span className="font-sans text-[13px] text-muted-foreground">
            {timeAgo(row.created_at)}
          </span>
        ),
      },
      {
        header: "",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`/admin/orders/${row.id}`}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              aria-label="View"
            >
              <Eye size={15} />
            </Link>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Sales"
        title="Orders"
        description="View and manage customer orders."
      />

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        searchKeys={["order_number", "customer_name", "customer_email"]}
        searchPlaceholder="Search orders…"
        emptyIcon={ShoppingCart}
        emptyTitle="No orders yet"
        emptyDescription="Orders placed through the marketplace will show up here."
        initialSortKey="created_at"
        initialSortDir="desc"
      />
    </div>
  )
}
