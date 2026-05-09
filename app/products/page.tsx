import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export const metadata = {
  title: 'Products',
  description: 'Manage your products',
}

export default async function ProductsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch products
  const { data: products, error } = await supabase
    .from('product')
    .select('*')
    .order('prodcode', { ascending: true })

  if (error) {
    console.error('Error fetching products:', error)
  }

  return (
    <>
      <AppHeader />
      <main className="flex-1">
        <div className="space-y-6 p-4 md:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Products</h1>
              <p className="mt-2 text-gray-600">
                Manage your product inventory
              </p>
            </div>
            <Link href="/products/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Product
              </Button>
            </Link>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Reorder Level</TableHead>
                  <TableHead>Standard Price</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products && products.length > 0 ? (
                  products.map((product) => (
                    <TableRow key={product.prodcode}>
                      <TableCell className="font-medium">
                        {product.prodcode}
                      </TableCell>
                      <TableCell>{product.prodname}</TableCell>
                      <TableCell>{product.reorderLevel}</TableCell>
                      <TableCell>
                        {product.standardPrice
                          ? `$${parseFloat(product.standardPrice).toFixed(2)}`
                          : '-'}
                      </TableCell>
                      <TableCell>
                        <Link href={`/products/${product.prodcode}`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8">
                      No products found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </>
  )
}
