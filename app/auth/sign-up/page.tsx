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
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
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
    
    // Fallback for SSR context (shouldn't reach here in signup page)
    return 'http://localhost:3000/auth/callback'
  }

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!fullName.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password) {
      setError('Please enter a password.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (password !== repeatPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getRedirectUrl(),
          data: {
            full_name: fullName,
          },
        },
      })
      if (error) throw error
      router.push('/auth/sign-up-success')
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : 'An error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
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
      setError(error instanceof Error ? error.message : 'Unable to register with Google.')
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.16),transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.15),transparent_30%)] px-4 py-10 text-slate-900 dark:text-slate-100">
      <div className="w-full max-w-5xl rounded-[2rem] border border-slate-200/70 bg-white/90 shadow-[0_40px_120px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="p-10 sm:p-12">
            <div className="mb-8 inline-flex items-center rounded-full bg-pink-100 px-4 py-2 text-sm font-semibold text-pink-700 dark:bg-pink-950/50 dark:text-pink-200">
              HOPE, INC.
            </div>
            <div className="max-w-xl space-y-4">
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Create account
              </h1>
              <p className="text-base leading-7 text-slate-600 dark:text-slate-400">
                Join HOPE, INC. and start managing your inventory today.
              </p>
            </div>

            <div className="mt-10 rounded-[2rem] border border-slate-200/80 bg-slate-50/90 p-8 shadow-sm dark:border-slate-700/70 dark:bg-slate-900/85">
              <form onSubmit={handleSignUp} className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="full-name">Full Name</Label>
                  <Input
                    id="full-name"
                    type="text"
                    placeholder="John Doe"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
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
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="********"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="repeat-password">Repeat Password</Label>
                  <Input
                    id="repeat-password"
                    type="password"
                    placeholder="********"
                    autoComplete="new-password"
                    value={repeatPassword}
                    onChange={(e) => setRepeatPassword(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200" aria-live="polite">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full rounded-[1.5rem] bg-pink-600 px-6 py-4 text-base font-semibold text-white shadow-xl shadow-pink-600/15 hover:bg-pink-700" disabled={isLoading}>
                  {isLoading ? 'Creating account…' : 'Register'}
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
                onClick={handleGoogleSignUp}
                disabled={isLoading}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
                  <path fill="#4285F4" d="M23.2 12.3c0-.8-.1-1.6-.3-2.3H12v4.4h6.5c-.3 1.8-1.5 3.3-3.2 4.2v3.5h5.2c3.1-2.8 4.8-7 4.8-12z" />
                  <path fill="#34A853" d="M12 24c2.7 0 5-0.9 6.7-2.5l-5.1-3.5c-1 0.7-2.3 1.1-3.6 1.1-2.8 0-5.2-1.9-6.1-4.5H0.6v3.5C2.4 21.8 7 24 12 24z" />
                  <path fill="#FBBC05" d="M5.9 14.6c-0.2-0.7-0.3-1.4-0.3-2.1s0.1-1.4 0.3-2.1V7h-5.3C0.8 9.1 0 10.9 0 12.5s0.8 3.4 2.1 4.9l3.8-2.8z" />
                  <path fill="#EA4335" d="M12 4.8c1.5 0 2.9 0.5 4 1.6l3-3C17 1.8 14.7 1 12 1 7 1 2.4 3.2 0.6 6.5l3.8 2.9C6.8 6.8 9.2 4.8 12 4.8z" />
                </svg>
                Register with Google
              </Button>

              <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                Already have an account?{' '}
                <Link href="/auth/login" className="font-semibold text-slate-900 underline decoration-pink-500 underline-offset-4 dark:text-white">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center bg-gradient-to-b from-fuchsia-700 via-pink-600 to-orange-500 p-10 text-white">
            <div className="space-y-6 rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl shadow-slate-950/20 backdrop-blur-xl">
              <p className="text-sm uppercase tracking-[0.35em] text-slate-200/80">HOPE, INC.</p>
              <h2 className="text-3xl font-semibold">Start managing inventory the easy way</h2>
              <p className="text-sm leading-6 text-slate-100/90">
                Build the foundation for your product workflow with a polished account experience and single sign-on support.
              </p>
              <div className="grid gap-3">
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-200/80">Inventory value</p>
                  <p className="mt-3 text-3xl font-semibold">$142.5k</p>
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
