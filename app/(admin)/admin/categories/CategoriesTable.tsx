"use client"

import Link from "next/link"
import { Tag, Pencil } from "lucide-react"
import { useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable"
import { ConfirmDelete } from "@/components/admin/ConfirmDelete"
import { PageHeader } from "@/components/admin/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { deleteCategory } from "./actions"

type CategoryRow = {
  id: number
  name_en: string
  name_am: string | null
  sort_order: number
}

export default function CategoriesTable({
  rows,
}: {
  rows: CategoryRow[]
}) {
  const columns: DataTableColumn<CategoryRow>[] = useMemo(
    () => [
      {
        header: "Name",
        sortKey: "name_en",
        cell: (row) => (
          <div className="flex flex-col">
            <span className="font-sans text-[14px] font-semibold text-foreground">
              {row.name_en}
            </span>
            {row.name_am && (
              <span className="font-sans text-[12px] text-muted-foreground">
                {row.name_am}
              </span>
            )}
          </div>
        ),
      },
      {
        header: "Sort order",
        sortKey: "sort_order",
        className: "w-24",
        cell: (row) => (
          <span className="font-mono text-[13px] text-muted-foreground">
            {row.sort_order}
          </span>
        ),
      },
      {
        header: "",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`/admin/categories/${row.id}/edit`}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              aria-label="Edit"
            >
              <Pencil size={15} />
            </Link>
            <ConfirmDelete
              itemName={row.name_en}
              onDelete={() => deleteCategory(row.id)}
              redirect="/admin/categories"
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
        eyebrow="Taxonomy"
        title="Categories"
        description="Manage the product categories shown across the site."
        actions={
          <Button asChild>
            <Link href="/admin/categories/new">
              <Plus size={16} />
              Add category
            </Link>
          </Button>
        }
      />

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        searchKeys={["name_en", "name_am"]}
        searchPlaceholder="Search categories…"
        emptyIcon={Tag}
        emptyTitle="No categories yet"
        emptyDescription="Add your first product category."
        initialSortKey="sort_order"
      />
    </div>
  )
}
