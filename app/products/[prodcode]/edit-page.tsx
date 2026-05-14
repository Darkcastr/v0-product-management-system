import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { AppLayout } from '@/components/app-layout'
import { ProductForm } from '@/components/product-form'

export const metadata = {
  title: 'Edit Product',
  description: 'Edit product details',
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ prodcode: string }>
}) {
  const { prodcode } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: product, error } = await supabase
    .from('product')
    .select('*')
    .eq('prodcode', prodcode)
    .single()

  if (error || !product) {
    notFound()
  }

  return (
    <AppLayout>
      <div className="space-y-6 p-4 md:p-6 max-w-2xl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Product</h1>
          <p className="mt-2 text-gray-600">
            Editing <span className="font-medium text-gray-900">{product.prodcode}</span>
            {' — '}{product.prodname}
          </p>
        </div>
        <ProductForm mode="edit" product={product} />
      </div>
    </AppLayout>
  )
}
