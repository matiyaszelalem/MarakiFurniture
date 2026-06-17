/** Format an integer ETB amount as a display string, e.g. 45000 -> "45,000 ETB". */
export function formatETB(value: number): string {
  return `${(value ?? 0).toLocaleString("en-US")} ETB`
}

/** Format an ISO timestamp as a relative time (e.g. "2h ago"). */
export function timeAgo(iso: string): string {
  const date = new Date(iso)
  const diffMs = Date.now() - date.getTime()
  const sec = Math.round(diffMs / 1000)
  const min = Math.round(sec / 60)
  const hr = Math.round(min / 60)
  const day = Math.round(hr / 24)

  if (sec < 45) return "just now"
  if (min < 60) return `${min}m ago`
  if (hr < 24) return `${hr}h ago`
  if (day < 7) return `${day}d ago`
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })
}

/** Format an ISO timestamp as a full readable date+time. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

/** Human-readable subject key → label. */
const SUBJECT_LABELS: Record<string, string> = {
  general: "General Inquiry",
  custom: "Custom Build Quote",
  showroom: "Showroom Visit",
  corporate: "Corporate / Bulk",
  other: "Other",
}

export function subjectLabel(subject: string): string {
  return SUBJECT_LABELS[subject] ?? subject
}
