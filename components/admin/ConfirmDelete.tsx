"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Trash2, Loader2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

interface ConfirmDeleteProps {
  onDelete: () => Promise<{ ok: boolean; error?: string }>
  itemName: string
  /** where to revalidate/redirect after delete */
  redirect?: string
  size?: "icon" | "inline"
  label?: string
}

export function ConfirmDelete({
  onDelete,
  itemName,
  redirect,
  size = "icon",
  label,
}: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const { toast } = useToast()
  const router = useRouter()

  const handleConfirm = () => {
    startTransition(async () => {
      const result = await onDelete()
      if (!result.ok) {
        toast({
          title: "Delete failed",
          description: result.error ?? "Please try again.",
          variant: "error",
        })
        setOpen(false)
        return
      }
      toast({
        title: "Deleted",
        description: `“${itemName}” was removed.`,
        variant: "success",
      })
      setOpen(false)
      if (redirect) router.push(redirect)
      router.refresh()
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {size === "icon" ? (
          <button
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
              pending && "opacity-60"
            )}
            aria-label="Delete"
            disabled={pending}
          >
            {pending ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
          </button>
        ) : (
          <button
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-border bg-card px-3 font-sans text-[13px] font-semibold text-destructive transition-colors hover:bg-destructive/5 disabled:opacity-60"
            disabled={pending}
          >
            {pending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            {label ?? "Delete"}
          </button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “{itemName}”?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. The record will be permanently removed from your database.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={pending}>
            {pending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
