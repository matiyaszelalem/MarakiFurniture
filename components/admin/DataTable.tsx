"use client"

import { useState, useMemo, type ReactNode } from "react"
import {
  Search,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { EmptyState } from "@/components/admin/EmptyState"

export interface DataTableColumn<T> {
  /** header label */
  header: string
  /** key into the row for sorting (undefined = not sortable) */
  sortKey?: keyof T
  /** how to render a cell; receives the row */
  cell: (row: T) => ReactNode
  /** tailwind classes for cell alignment / width */
  className?: string
  /** hide this column below the `sm` breakpoint */
  hideOnMobile?: boolean
}

interface DataTableProps<T> {
  rows: T[]
  columns: DataTableColumn<T>[]
  /** get the unique id for a row */
  getRowId: (row: T) => string | number
  /** fields to match against the search box */
  searchKeys: (keyof T)[]
  searchPlaceholder?: string
  /** extra controls rendered next to the search box */
  toolbar?: ReactNode
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyDescription?: string
  initialSortKey?: keyof T
  initialSortDir?: "asc" | "desc"
}

export function DataTable<T extends Record<string, any>>({
  rows,
  columns,
  getRowId,
  searchKeys,
  searchPlaceholder = "Search…",
  toolbar,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  initialSortKey,
  initialSortDir = "asc",
}: DataTableProps<T>) {
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState<keyof T | undefined>(initialSortKey)
  const [sortDir, setSortDir] = useState<"asc" | "desc">(initialSortDir)

  const processed = useMemo(() => {
    let result = [...rows]

    if (query.trim()) {
      const q = query.toLowerCase()
      result = result.filter((row) =>
        searchKeys.some((key) => {
          const val = row[key]
          return val != null && String(val).toLowerCase().includes(q)
        })
      )
    }

    if (sortKey) {
      result.sort((a, b) => {
        const av = a[sortKey]
        const bv = b[sortKey]
        if (av == null && bv == null) return 0
        if (av == null) return 1
        if (bv == null) return -1
        if (typeof av === "number" && typeof bv === "number") {
          return sortDir === "asc" ? av - bv : bv - av
        }
        const cmp = String(av).localeCompare(String(bv))
        return sortDir === "asc" ? cmp : -cmp
      })
    }

    return result
  }, [rows, query, sortKey, sortDir, searchKeys])

  const toggleSort = (key: keyof T) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("asc")
    }
  }

  return (
    <div className="card-base overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-[8px] border border-border bg-background py-2 pl-9 pr-3 font-sans text-[14px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
          />
        </div>
        {toolbar && <div className="flex items-center gap-2">{toolbar}</div>}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between px-4 py-2.5">
        <p className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
          {processed.length} {processed.length === 1 ? "item" : "items"}
        </p>
      </div>

      {/* Table / empty */}
      {processed.length === 0 ? (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          className="border-0 bg-transparent"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-y border-border bg-secondary/30">
                {columns.map((col, i) => {
                  const sortable = !!col.sortKey
                  const active = sortKey === col.sortKey
                  return (
                    <th
                      key={i}
                      className={cn(
                        "px-4 py-3 text-left font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground",
                        col.hideOnMobile && "hidden sm:table-cell",
                        sortable && "cursor-pointer select-none hover:text-foreground",
                        col.className
                      )}
                      onClick={() => sortable && col.sortKey && toggleSort(col.sortKey)}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {col.header}
                        {sortable &&
                          (active ? (
                            sortDir === "asc" ? (
                              <ArrowUp size={12} className="text-primary" />
                            ) : (
                              <ArrowDown size={12} className="text-primary" />
                            )
                          ) : (
                            <ArrowUpDown size={12} className="text-muted-foreground/50" />
                          ))}
                      </span>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {processed.map((row) => (
                <tr
                  key={getRowId(row)}
                  className="border-b border-border/60 transition-colors last:border-0 hover:bg-secondary/20"
                >
                  {columns.map((col, i) => (
                    <td
                      key={i}
                      className={cn(
                        "px-4 py-3.5 align-middle font-sans text-[14px] text-foreground",
                        col.hideOnMobile && "hidden sm:table-cell",
                        col.className
                      )}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
