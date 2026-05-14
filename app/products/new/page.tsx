import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppLayout } from '@/components/app-layout'
import { ProductForm } from '@/components/product-form'

export const metadata = {
  title: 'New Product',
  description: 'Add a new product',
}

export default async function NewProductPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  return (
    <AppLayout>
      <div className="space-y-6 p-4 md:p-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">New Product</h1>
          <p className="mt-2 text-gray-600">Add a new product to your inventory</p>
        </div>
        <ProductForm mode="create" />
      </div>
    </AppLayout>
  )
}
