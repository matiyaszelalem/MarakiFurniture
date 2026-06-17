import { notFound } from "next/navigation"
import { Mail, Phone, Clock, Tag } from "lucide-react"
import { createAdminClient } from "@/lib/supabase/admin"
import { PageHeader } from "@/components/admin/PageHeader"
import { Badge } from "@/components/admin/Badge"
import { MessageActions } from "@/components/admin/MessageActions"
import { setMessageRead } from "../actions"
import { formatDateTime, subjectLabel } from "@/lib/format"

export default async function MessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numericId = Number(id)
  if (!Number.isFinite(numericId)) notFound()

  const supabase = createAdminClient()
  const { data } = await supabase
    .from("messages")
    .select("id, name, email, phone, subject, message, is_read, created_at")
    .eq("id", numericId)
    .single()

  if (!data) notFound()

  // Mark as read on first view (fire-and-forget server action).
  if (!data.is_read) {
    setMessageRead(data.id, true)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Inbox"
        title={data.name}
        description={
          <span className="flex flex-wrap items-center gap-2 pt-1">
            <Badge variant="neutral">{subjectLabel(data.subject)}</Badge>
            {data.is_read ? (
              <Badge variant="success">Read</Badge>
            ) : (
              <Badge variant="warning">Unread</Badge>
            )}
          </span>
        }
        actions={<MessageActions id={data.id} isRead={data.is_read} name={data.name} />}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Message body */}
        <div className="card-base p-6 lg:col-span-2">
          <div className="mb-4 border-b border-border pb-4">
            <p className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
              Message
            </p>
          </div>
          <p className="whitespace-pre-wrap font-sans text-[15px] leading-[1.8] text-foreground">
            {data.message}
          </p>
        </div>

        {/* Sender info */}
        <div className="card-base flex flex-col gap-5 p-6">
          <p className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
            Sender
          </p>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary/[0.08]">
              <Mail size={16} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                Email
              </p>
              <a
                href={`mailto:${data.email}`}
                className="break-all font-sans text-[14px] font-medium text-foreground transition-colors hover:text-primary"
              >
                {data.email}
              </a>
            </div>
          </div>

          {data.phone && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary/[0.08]">
                <Phone size={16} className="text-primary" />
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                  Phone
                </p>
                <a
                  href={`tel:${data.phone}`}
                  className="font-sans text-[14px] font-medium text-foreground transition-colors hover:text-primary"
                >
                  {data.phone}
                </a>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary/[0.08]">
              <Tag size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                Subject
              </p>
              <p className="font-sans text-[14px] font-medium text-foreground">
                {subjectLabel(data.subject)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-primary/[0.08]">
              <Clock size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                Received
              </p>
              <p className="font-sans text-[14px] font-medium text-foreground">
                {formatDateTime(data.created_at)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
