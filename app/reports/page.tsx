import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/app-header'

export const metadata = {
  title: 'Reports',
  description: 'Product reports and analytics',
}

export default async function ReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <>
      <AppHeader />
      <main className="flex-1 p-6">
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="mt-4 text-gray-600">Coming soon</p>
      </main>
    </>
  )
}
