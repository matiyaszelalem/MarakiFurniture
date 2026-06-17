"use client"

import { AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

/** Shared input styling + field scaffolding for admin forms. */

export function inputCls(hasError?: boolean) {
  return cn(
    "h-[42px] w-full rounded-[8px] border bg-background px-3.5 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12",
    hasError ? "border-destructive" : "border-border"
  )
}

export function textareaCls(hasError?: boolean) {
  return cn(
    "w-full rounded-[8px] border bg-background px-3.5 py-2.5 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12 resize-none",
    hasError ? "border-destructive" : "border-border"
  )
}

export function Field({
  label,
  error,
  required,
  hint,
  children,
}: {
  label: string
  error?: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-sans text-[13px] font-medium text-foreground">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="font-sans text-[11px] text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p className="flex items-center gap-1 font-sans text-[12px] text-destructive">
          <AlertCircle size={12} />
          {error}
        </p>
      )}
    </div>
  )
}

const chevronBg =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")"

export function Select({
  name,
  defaultValue,
  error,
  children,
}: {
  name: string
  defaultValue: string
  error?: boolean
  children: React.ReactNode
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      className={cn(
        "h-[42px] w-full appearance-none rounded-[8px] border bg-background px-3.5 pr-9 font-sans text-[15px] text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12",
        error ? "border-destructive" : "border-border"
      )}
      style={{
        backgroundImage: chevronBg,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 12px center",
      }}
    >
      {children}
    </select>
  )
}
