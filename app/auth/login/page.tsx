'use client'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

const validateEmail = (value: string) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export default function Page() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const getRedirectUrl = () => {
    // Try to use explicitly set env var first (for production/custom setups)
    if (process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL) {
      return process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
    }
    
    // Fallback to current origin for development
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/auth/callback`
    }
    
    // Fallback for SSR context (shouldn't reach here in login page)
    return 'http://localhost:3000/auth/callback'
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        options: {
          emailRedirectTo: getRedirectUrl(),
        },
      })

      if (error) throw error
      router.push('/products')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getRedirectUrl(),
        },
      })

      if (error) throw error
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'Unable to sign in with Google.')
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.2),transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.18),transparent_28%)] px-4 py-10 text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-5xl rounded-[2rem] border border-slate-200/70 bg-white/90 shadow-[0_40px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80">
        <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
          <div className="p-10 sm:p-12">
            <div className="mb-8 inline-flex items-center rounded-full bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-200">
              HOPE, INC.
            </div>
            <div className="max-w-xl space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Welcome back
              </h1>
              <p className="text-base leading-7 text-slate-600 dark:text-slate-400">
                Please enter your details to sign in to the Product Management System.
              </p>
            </div>

            <div className="mt-10 rounded-[2rem] border border-slate-200/80 bg-slate-50/90 p-8 shadow-sm dark:border-slate-700/70 dark:bg-slate-900/85">
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@hopeinc.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="password">Password</Label>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      Forgot password?
                    </span>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200" aria-live="polite">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full rounded-[1.5rem] bg-violet-700 px-6 py-4 text-base font-semibold text-white shadow-xl shadow-violet-600/15 hover:bg-violet-800" disabled={isLoading}>
                  {isLoading ? 'Signing in…' : 'Sign In'}
                </Button>
              </form>

              <div className="mt-6 flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                <span className="h-px flex-1 bg-slate-300/80 dark:bg-slate-700" />
                <span>Or continue with</span>
                <span className="h-px flex-1 bg-slate-300/80 dark:bg-slate-700" />
              </div>

              <Button
                type="button"
                variant="outline"
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-[1.5rem] border-slate-300 bg-white px-6 py-4 text-sm text-slate-700 shadow-sm hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
                  <path fill="#4285F4" d="M23.2 12.3c0-.8-.1-1.6-.3-2.3H12v4.4h6.5c-.3 1.8-1.5 3.3-3.2 4.2v3.5h5.2c3.1-2.8 4.8-7 4.8-12z" />
                  <path fill="#34A853" d="M12 24c2.7 0 5-0.9 6.7-2.5l-5.1-3.5c-1 0.7-2.3 1.1-3.6 1.1-2.8 0-5.2-1.9-6.1-4.5H0.6v3.5C2.4 21.8 7 24 12 24z" />
                  <path fill="#FBBC05" d="M5.9 14.6c-0.2-0.7-0.3-1.4-0.3-2.1s0.1-1.4 0.3-2.1V7h-5.3C0.8 9.1 0 10.9 0 12.5s0.8 3.4 2.1 4.9l3.8-2.8z" />
                  <path fill="#EA4335" d="M12 4.8c1.5 0 2.9 0.5 4 1.6l3-3C17 1.8 14.7 1 12 1 7 1 2.4 3.2 0.6 6.5l3.8 2.9C6.8 6.8 9.2 4.8 12 4.8z" />
                </svg>
                Sign in with Google
              </Button>

              <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                Don&apos;t have an account?{' '}
                <Link href="/auth/sign-up" className="font-semibold text-slate-900 underline decoration-violet-500 underline-offset-4 dark:text-white">
                  Register here
                </Link>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center bg-gradient-to-b from-violet-700 via-fuchsia-700 to-pink-600 p-10 text-white">
            <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-200/80">Product Management</p>
              <h2 className="text-3xl font-semibold">Manage inventory with confidence</h2>
              <p className="text-sm leading-6 text-slate-100/90">
                Easily track active products, inventory value, and low-stock alerts from one clean dashboard.
              </p>
              <div className="grid gap-3">
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-200/80">Total products</p>
                  <p className="mt-3 text-3xl font-semibold">2,482</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-200/80">Low stock alert</p>
                  <p className="mt-3 text-3xl font-semibold">14 Items</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
