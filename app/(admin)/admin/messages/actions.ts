"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"

/** Mark a single message read (or unread). */
export async function setMessageRead(
  id: number,
  isRead: boolean
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase
    .from("messages")
    .update({ is_read: isRead })
    .eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/messages")
  revalidatePath(`/admin/messages/${id}`)
  revalidatePath("/admin")
  return { ok: true }
}

/** Delete a message. */
export async function deleteMessage(
  id: number
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createAdminClient()
  const { error } = await supabase.from("messages").delete().eq("id", id)
  if (error) return { ok: false, error: error.message }
  revalidatePath("/admin/messages")
  revalidatePath("/admin")
  return { ok: true }
}
