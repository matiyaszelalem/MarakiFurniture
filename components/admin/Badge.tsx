import { cn } from "@/lib/utils"

type BadgeVariant = "success" | "warning" | "destructive" | "info" | "neutral"

const variantMap: Record<BadgeVariant, string> = {
  success: "bg-success/10 text-success border-success/20",
  warning: "bg-warning/15 text-primary-dark border-warning/30",
  destructive: "bg-destructive/10 text-destructive border-destructive/20",
  info: "bg-info/10 text-info border-info/20",
  neutral: "bg-muted text-muted-foreground border-border",
}

export function Badge({
  children,
  variant = "neutral",
  className,
}: {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide",
        variantMap[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
