'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Eye, EyeOff, Loader2, AlertCircle, Lock, Mail } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

function SignInForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const redirectPath = searchParams.get('redirect') || '/admin'
  const errorCode = searchParams.get('error')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      setLoading(false)
      setError(
        error.message.toLowerCase().includes('invalid login')
          ? 'Incorrect email or password.'
          : error.message
      )
      return
    }

    // Session cookie is now set — go to the dashboard.
    router.push(redirectPath)
    router.refresh()
  }

  return (
    <div className="w-full max-w-md">
      <div className="card-base p-7 sm:p-8">
        {/* Header */}
        <div className="mb-7">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-[10px] bg-primary/[0.08]">
            <Lock size={20} className="text-primary" />
          </div>
          <h2 className="font-heading text-[22px] font-bold text-foreground">
            Admin sign in
          </h2>
          <p className="mt-1.5 font-sans text-[14px] text-muted-foreground">
            Secure access to the Maraki dashboard.
          </p>
        </div>

        {errorCode === 'forbidden' && (
          <div className="mb-5 flex items-start gap-2.5 rounded-[8px] border border-warning/30 bg-warning/10 px-4 py-3">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-primary-dark" />
            <p className="font-sans text-[13px] leading-relaxed text-foreground">
              Your account doesn&apos;t have admin access. Ask an administrator to
              promote your account.
            </p>
          </div>
        )}
        {errorCode === 'auth' && (
          <div className="mb-5 flex items-start gap-2.5 rounded-[8px] border border-destructive/30 bg-destructive/10 px-4 py-3">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-destructive" />
            <p className="font-sans text-[13px] leading-relaxed text-foreground">
              Authentication failed. Please try again.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-email" className="font-sans text-[13px] font-medium text-foreground">
              Email
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="signin-email"
                type="email"
                required
                placeholder="you@marakifurniture.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-[8px] border border-border bg-background py-3 pl-10 pr-4 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="signin-password" className="font-sans text-[13px] font-medium text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-[8px] border border-border bg-background py-3 pl-10 pr-11 font-sans text-[15px] text-foreground placeholder:text-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/12"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary mt-2 w-full py-[13px] disabled:opacity-80"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="mr-2 animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>
        </form>
      </div>

      {/* Demo credentials hint */}
      <div className="mt-5 rounded-[10px] border border-border bg-secondary/40 px-4 py-3.5">
        <p className="font-mono text-[10px] uppercase tracking-[2px] text-muted-foreground">
          Demo accounts
        </p>
        <div className="mt-2 space-y-1.5 font-sans text-[12px] text-muted-foreground">
          <p>
            <span className="font-semibold text-foreground">Admin:</span>{' '}
            admin@maraki.dev / MarakiAdmin2026!
          </p>
          <p>
            <span className="font-semibold text-foreground">Editor:</span>{' '}
            editor@maraki.dev / MarakiEditor2026!
          </p>
        </div>
      </div>
    </div>
  )
}

export default function SignIn() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  )
}
