"use client"

import Link from "next/link"
import { Package, Pencil, Star, AlertTriangle } from "lucide-react"
import { useMemo } from "react"
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable"
import { Badge } from "@/components/admin/Badge"
import { ConfirmDelete } from "@/components/admin/ConfirmDelete"
import { PageHeader } from "@/components/admin/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { deleteProduct } from "./actions"

type ProductRow = {
  id: number
  product_key: string | null
  name_en: string | null
  category: string | null
  material: string | null
  price_display: string | null
  price_val: number | null
  rating: number | null
  in_stock: boolean | null
  stock_quantity: number | null
  low_stock_threshold: number | null
  image_url: string | null
}

export default function ProductsTable({ rows }: { rows: ProductRow[] }) {
  const columns: DataTableColumn<ProductRow>[] = useMemo(
    () => [
      {
        header: "Product",
        sortKey: "name_en",
        cell: (row) => (
          <div className="flex items-center gap-3">
            {/* Thumbnail */}
            {row.image_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={row.image_url}
                alt=""
                className="h-10 w-10 shrink-0 rounded-[6px] border border-border object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-border bg-secondary">
                <Package size={16} className="text-muted-foreground" />
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-sans text-[14px] font-semibold text-foreground">
                {row.name_en ?? "—"}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                {row.product_key ?? "—"}
              </span>
            </div>
          </div>
        ),
      },
      {
        header: "Category",
        sortKey: "category",
        hideOnMobile: true,
        cell: (row) => row.category ?? "—",
      },
      {
        header: "Price",
        sortKey: "price_val",
        cell: (row) => (
          <span className="font-sans text-[14px] font-semibold text-foreground">
            {row.price_display ?? "—"}
          </span>
        ),
      },
      {
        header: "Stock",
        sortKey: "stock_quantity",
        cell: (row) => {
          const qty = row.stock_quantity ?? 0
          const threshold = row.low_stock_threshold ?? 3
          if (qty === 0) return <Badge variant="destructive">Out</Badge>
          if (qty <= threshold)
            return (
              <Badge variant="warning">
                {qty} left
              </Badge>
            )
          return <Badge variant="success">{qty} in stock</Badge>
        },
      },
      {
        header: "Rating",
        sortKey: "rating",
        hideOnMobile: true,
        cell: (row) =>
          row.rating ? (
            <span className="inline-flex items-center gap-1 font-sans text-[13px] text-foreground">
              <Star size={13} className="fill-primary text-primary" />
              {row.rating}
            </span>
          ) : (
            "—"
          ),
      },
      {
        header: "",
        className: "text-right",
        cell: (row) => (
          <div className="flex items-center justify-end gap-1">
            <Link
              href={`/admin/products/${row.id}/edit`}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              aria-label="Edit"
            >
              <Pencil size={15} />
            </Link>
            <ConfirmDelete
              itemName={row.name_en ?? `#${row.id}`}
              onDelete={() => deleteProduct(row.id)}
              redirect="/admin/products"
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
        eyebrow="Catalog"
        title="Products"
        description="Create, edit, and manage your furniture catalog."
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus size={16} />
              Add product
            </Link>
          </Button>
        }
      />

      <DataTable
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        searchKeys={["name_en", "product_key", "category", "material"]}
        searchPlaceholder="Search products…"
        emptyIcon={Package}
        emptyTitle="No products yet"
        emptyDescription="Add your first furniture piece to the catalog."
        initialSortKey="name_en"
      />
    </div>
  )
}
