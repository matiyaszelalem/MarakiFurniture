"use client"

import Link from "next/link"
import { Receipt, Pencil } from "lucide-react"
import { useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable"
import { ConfirmDelete } from "@/components/admin/ConfirmDelete"
import { PageHeader } from "@/components/admin/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { deleteExpense } from "./actions"
import { formatETB } from "@/lib/format"

type ExpenseRow = {
  id: number
  title: string
  amount: number
  category: string
  expense_date: string
  notes: string | null
  created_at: string
}

export default function ExpensesTable({ rows }: { rows: ExpenseRow[] }) {
  const columns: DataTableColumn<ExpenseRow>[] = useMemo(
    () => [
      {
        header: "Title",
        sortKey: "title",
        cell: (row) => (
          <div className="flex flex-col">
            <span className="font-sans text-[14px] font-semibold text-foreground">
              {row.title}
            </span>
            {row.notes && (
              <span className="font-sans text-[12px] text-muted-foreground line-clamp-1 max-w-[240px]">
                {row.notes}
              </span>
            )}
          </div>
        ),
      },
      {
        header: "Category",
        sortKey: "category",
        hideOnMobile: true,
        cell: (row) => (
          <span className="font-mono text-[12px] uppercase tracking-wide text-muted-foreground">
            {row.category}
          </span>
        ),
      },
      {
        header: "Amount",
        sortKey: "amount",
        cell: (row) => (
          <span className="font-sans text-[14px] font-semibold text-destructive">
            −{formatETB(row.amount)}
          </span>
        ),
      },
      {
        header: "Date",
        sortKey: "expense_date",
        hideOnMobile: true,
        cell: (row) => (
          <span className="font-sans text-[13px] text-muted-foreground">
            {row.expense_date}
          </span>
        ),
      },
      {
        header: "",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`/admin/expenses/${row.id}/edit`}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              aria-label="Edit"
            >
              <Pencil size={15} />
            </Link>
            <ConfirmDelete
              itemName={row.title}
              onDelete={() => deleteExpense(row.id)}
              redirect="/admin/expenses"
            />
          </div>
        ),
      },
    ],
    []
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Finance"
        title="Expenses"
        description="Track your business expenses."
        actions={
          <Button asChild>
            <Link href="/admin/expenses/new">
              <Plus size={16} />
              Add expense
            </Link>
          </Button>
        }
      />

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        searchKeys={["title", "category", "notes"]}
        searchPlaceholder="Search expenses…"
        emptyIcon={Receipt}
        emptyTitle="No expenses yet"
        emptyDescription="Log your first business expense."
        initialSortKey="expense_date"
        initialSortDir="desc"
      />
    </div>
  )
}
