import { Mail } from "lucide-react"
import { createAdminClient } from "@/lib/supabase/admin"
import { PageHeader } from "@/components/admin/PageHeader"
import {
  MessagesList,
  type MessageListItem,
} from "@/components/admin/MessagesList"

export default async function MessagesPage() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from("messages")
    .select("id, name, email, subject, message, is_read, created_at")
    .order("created_at", { ascending: false })

  const messages: MessageListItem[] =
    (data as MessageListItem[] | null) ?? []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        description="Contact form submissions from your storefront."
      />

      <MessagesList messages={messages} />
    </div>
  )
}
