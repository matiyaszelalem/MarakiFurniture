"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { MailOpen, Mail, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/admin/Badge"
import { EmptyState } from "@/components/admin/EmptyState"
import { timeAgo, subjectLabel } from "@/lib/format"

export interface MessageListItem {
  id: number
  name: string
  email: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

type Filter = "all" | "unread"

export function MessagesList({ messages }: { messages: MessageListItem[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [query, setQuery] = useState("")

  const unreadCount = messages.filter((m) => !m.is_read).length

  const filtered = useMemo(() => {
    let result = [...messages]
    if (filter === "unread") result = result.filter((m) => !m.is_read)
    if (query.trim()) {
      const q = query.toLowerCase()
      result = result.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
      )
    }
    return result
  }, [messages, filter, query])

  return (
    <div className="card-base overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-[8px] bg-secondary/60 p-1">
          <FilterTab
            active={filter === "all"}
            onClick={() => setFilter("all")}
            label="All"
            count={messages.length}
          />
          <FilterTab
            active={filter === "unread"}
            onClick={() => setFilter("unread")}
            label="Unread"
            count={unreadCount}
          />
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages…"
            className="w-full rounded-[8px] border border-border bg-background py-2 pl-9 pr-3 font-sans text-[14px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={filter === "unread" ? MailOpen : Mail}
          title={filter === "unread" ? "No unread messages" : "No messages yet"}
          description={
            filter === "unread"
              ? "You're all caught up."
              : "Contact form submissions will appear here."
          }
          className="border-0 bg-transparent"
        />
      ) : (
        <ul className="divide-y divide-border/60">
          {filtered.map((m) => (
            <li key={m.id}>
              <Link
                href={`/admin/messages/${m.id}`}
                className={cn(
                  "flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-secondary/30",
                  !m.is_read && "bg-primary/[0.03]"
                )}
              >
                {/* unread dot */}
                <span className="mt-1.5 flex h-2 w-2 shrink-0">
                  {!m.is_read && (
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "truncate font-sans text-[14px]",
                        m.is_read
                          ? "font-medium text-foreground"
                          : "font-bold text-foreground"
                      )}
                    >
                      {m.name}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                      {timeAgo(m.created_at)}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center gap-2">
                    <Badge variant="neutral">{subjectLabel(m.subject)}</Badge>
                    <span className="truncate font-sans text-[12px] text-muted-foreground">
                      {m.email}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-1 font-sans text-[13px] text-muted-foreground">
                    {m.message}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function FilterTab({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-sans text-[13px] font-medium transition-colors",
        active
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
      <span
        className={cn(
          "inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-bold",
          active ? "bg-primary/15 text-primary-dark" : "bg-muted text-muted-foreground"
        )}
      >
        {count}
      </span>
    </button>
  )
}
