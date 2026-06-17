"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Check, CheckCheck, ArrowLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { setMessageRead } from "@/app/(admin)/admin/messages/actions"
import { ConfirmDelete } from "@/components/admin/ConfirmDelete"
import { deleteMessage } from "@/app/(admin)/admin/messages/actions"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

interface MessageActionsProps {
  id: number
  isRead: boolean
  name: string
}

export function MessageActions({ id, isRead, name }: MessageActionsProps) {
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()
  const router = useRouter()

  const toggle = () => {
    const next = !isRead
    startTransition(async () => {
      const res = await setMessageRead(id, next)
      if (!res.ok) {
        toast({ title: "Update failed", description: res.error, variant: "error" })
        return
      }
      toast({
        title: next ? "Marked as read" : "Marked as unread",
        variant: "success",
      })
      router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/admin/messages"
        className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border bg-card px-3 font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
      >
        <ArrowLeft size={14} />
        Back
      </Link>

      <button
        onClick={toggle}
        disabled={pending}
        className={cn(
          "inline-flex h-9 items-center gap-1.5 rounded-[6px] border px-3 font-sans text-[13px] font-semibold transition-colors disabled:opacity-60",
          isRead
            ? "border-border bg-card text-foreground hover:bg-muted"
            : "border-success/30 bg-success/5 text-success hover:bg-success/10"
        )}
      >
        {pending ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isRead ? (
          <Check size={14} />
        ) : (
          <CheckCheck size={14} />
        )}
        {isRead ? "Mark unread" : "Mark read"}
      </button>

      <ConfirmDelete
        itemName={name}
        onDelete={() => deleteMessage(id)}
        redirect="/admin/messages"
        size="inline"
        label="Delete"
      />
    </div>
  )
}
