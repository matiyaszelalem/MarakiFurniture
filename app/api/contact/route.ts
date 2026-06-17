import { NextResponse } from "next/server"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.enum(["general", "custom", "showroom", "corporate", "other"]),
  message: z.string().trim().min(10).max(2000),
  // honeypot — must be empty
  website: z.string().max(0).optional().or(z.literal("")),
})

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your details and try again." },
      { status: 422 }
    )
  }

  const v = parsed.data
  const supabase = createAdminClient()

  const { error } = await supabase.from("messages").insert({
    name: v.name,
    email: v.email,
    phone: v.phone || null,
    subject: v.subject,
    message: v.message,
  })

  if (error) {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    )
  }

  return NextResponse.json({ ok: true }, { status: 201 })
}
