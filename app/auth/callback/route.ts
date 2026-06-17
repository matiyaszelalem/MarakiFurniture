import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Auth callback for magic-link and OAuth sign-ins.
 * Exchanges the `code` for a session cookie, then redirects.
 *
 * Honor a `redirect` query param (default `/admin`) so /login can point back.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/admin'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Failed exchange — send back to login with an error flag.
  return NextResponse.redirect(`${origin}/login?error=auth`)
}
