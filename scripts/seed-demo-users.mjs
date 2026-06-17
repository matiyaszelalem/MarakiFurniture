/**
 * scripts/seed-demo-users.mjs
 *
 * Creates demo admin/editor accounts in your Supabase project with passwords
 * so you can sign in at /login via email + password.
 *
 * Usage:
 *   node scripts/seed-demo-users.mjs
 *
 * Requires these env vars in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Idempotent: if a user already exists, their password is updated and their
 * profile role is set to admin. Safe to re-run.
 */

import { config } from "dotenv"
import { resolve } from "path"
import { createClient } from "@supabase/supabase-js"

config({ path: resolve(process.cwd(), ".env.local") })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "❌ Missing env vars. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set in .env.local"
  )
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const DEMO_USERS = [
  {
    email: "admin@maraki.dev",
    password: "MarakiAdmin2026!",
    role: "admin",
    name: "Maraki Admin",
  },
  {
    email: "editor@maraki.dev",
    password: "MarakiEditor2026!",
    role: "admin", // both can access the dashboard for demo purposes
    name: "Maraki Editor",
  },
]

async function upsertUser({ email, password, role, name }) {
  // Try to create; if the user exists, fetch then update the password.
  const { data: created, error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  })

  let userId

  if (createError) {
    // Likely "User already registered" — find and update instead.
    const { data: list, error: listError } = await supabase.auth.admin.listUsers()
    if (listError) throw new Error(`listUsers failed: ${listError.message}`)

    const existing = list.users.find((u) => u.email === email)
    if (!existing) throw new Error(`Could not create or find user ${email}`)

    const { error: updateError } = await supabase.auth.admin.updateUserById(
      existing.id,
      { password, email_confirm: true }
    )
    if (updateError) throw new Error(`updateUser failed: ${updateError.message}`)

    userId = existing.id
    console.log(`   ↳ Existing user found, password updated.`)
  } else {
    userId = created.user.id
    console.log(`   ↳ New user created.`)
  }

  // Upsert profile with the desired role.
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert({ id: userId, email, role }, { onConflict: "id" })

  if (profileError) throw new Error(`profile upsert failed: ${profileError.message}`)
  console.log(`   ↳ Profile set to role='${role}'.`)

  return userId
}

async function main() {
  console.log("\n🔑  Maraki Furniture — Seeding demo accounts\n")
  console.log(`   Target: ${SUPABASE_URL}\n`)

  for (const u of DEMO_USERS) {
    console.log(`▸ ${u.email}`)
    try {
      await upsertUser(u)
    } catch (err) {
      console.error(`   ❌ ${err.message}`)
    }
  }

  console.log("\n✅  Done. Demo credentials:\n")
  for (const u of DEMO_USERS) {
    console.log(`   ${u.email}  /  ${u.password}   (${u.role})`)
  }
  console.log("\n   Sign in at: http://localhost:3000/login\n")
}

main().catch((err) => {
  console.error("Fatal:", err)
  process.exit(1)
})
