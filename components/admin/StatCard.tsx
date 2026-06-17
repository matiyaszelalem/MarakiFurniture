import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  hint?: string
  accent?: "primary" | "success" | "warning" | "destructive" | "info"
  className?: string
}

const accentMap = {
  primary: "bg-primary/[0.08] text-primary",
  success: "bg-success/[0.08] text-success",
  warning: "bg-warning/[0.08] text-warning",
  destructive: "bg-destructive/[0.08] text-destructive",
  info: "bg-info/[0.08] text-info",
} as const

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = "primary",
  className,
}: StatCardProps) {
  return (
    <div className={cn("card-base p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-[28px] font-bold leading-none text-foreground">
            {value}
          </p>
          {hint && (
            <p className="mt-2 font-sans text-[12px] text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]",
            accentMap[accent]
          )}
        >
          <Icon size={18} />
        </div>
      </div>
    </div>
  )
}
