import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export const metadata = {
  title: 'HopeDB - Product Management',
  description: 'Product management and inventory system',
}

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/products')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-background">
        <div className="flex h-16 items-center justify-between px-4 md:px-6">
          <h1 className="text-2xl font-bold">HopeDB</h1>
        </div>
      </header>

      <main className="flex-1">
        <div className="flex min-h-full flex-col items-center justify-center p-4">
          <div className="max-w-md text-center">
            <h2 className="text-3xl font-bold mb-4">Product Management System</h2>
            <p className="text-gray-600 mb-8">
              Manage your products, inventory, and sales with HopeDB
            </p>
            <div className="space-y-3">
              <Link href="/auth/login" className="block">
                <Button className="w-full">Sign In</Button>
              </Link>
              <Link href="/auth/sign-up" className="block">
                <Button variant="outline" className="w-full">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
