import { cn } from "@/lib/utils"

interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div>
        {eyebrow && (
          <span className="section-heading-eyebrow mb-2 inline-block">
            {eyebrow}
          </span>
        )}
        <h1 className="font-heading text-[26px] font-bold leading-tight text-foreground sm:text-[30px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-xl font-sans text-[14px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
