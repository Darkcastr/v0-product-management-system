'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { ProductFormState } from '@/app/products/types'

export async function createProduct(
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const supabase = await createClient()

  const prodcode = formData.get('prodcode')?.toString().trim().toUpperCase()
  const prodname = formData.get('prodname')?.toString().trim()
  const unit = formData.get('unit')?.toString().trim()
  const standardPrice = formData.get('standardPrice')?.toString().trim()
  const reorderLevel = formData.get('reorderLevel')?.toString().trim()

  const errors: ProductFormState['errors'] = {}

  if (!prodcode) errors.prodcode = ['Product code is required']
  else if (prodcode.length > 6) errors.prodcode = ['Max 6 characters']

  if (!prodname) errors.prodname = ['Product name is required']
  else if (prodname.length > 30) errors.prodname = ['Max 30 characters']

  if (!unit) errors.unit = ['Unit is required']

  if (standardPrice && isNaN(parseFloat(standardPrice)))
    errors.standardPrice = ['Must be a valid number']

  if (reorderLevel && isNaN(parseInt(reorderLevel)))
    errors.reorderLevel = ['Must be a valid whole number']

  if (Object.keys(errors).length > 0) return { errors }

  const { error } = await supabase.from('product').insert({
    prodcode,
    prodname,
    unit,
    standardprice: standardPrice ? parseFloat(standardPrice) : null,
    reorderlevel: reorderLevel ? parseInt(reorderLevel) : null,
  })

  if (error) {
    if (error.code === '23505') {
      return { errors: { prodcode: ['A product with this code already exists'] } }
    }
    return { errors: { general: [error.message] } }
  }

  revalidatePath('/products')
  redirect('/products')
}

export async function updateProduct(
  prodcode: string,
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const supabase = await createClient()

  const prodname = formData.get('prodname')?.toString().trim()
  const unit = formData.get('unit')?.toString().trim()
  const standardPrice = formData.get('standardPrice')?.toString().trim()
  const reorderLevel = formData.get('reorderLevel')?.toString().trim()

  const errors: ProductFormState['errors'] = {}

  if (!prodname) errors.prodname = ['Product name is required']
  else if (prodname.length > 30) errors.prodname = ['Max 30 characters']

  if (!unit) errors.unit = ['Unit is required']

  if (standardPrice && isNaN(parseFloat(standardPrice)))
    errors.standardPrice = ['Must be a valid number']

  if (reorderLevel && isNaN(parseInt(reorderLevel)))
    errors.reorderLevel = ['Must be a valid whole number']

  if (Object.keys(errors).length > 0) return { errors }

  const { error } = await supabase
    .from('product')
    .update({
      prodname,
      unit,
      standardprice: standardPrice ? parseFloat(standardPrice) : null,
      reorderlevel: reorderLevel ? parseInt(reorderLevel) : null,
    })
    .eq('prodcode', prodcode)

  if (error) {
    return { errors: { general: [error.message] } }
  }

  revalidatePath('/products')
  revalidatePath(`/products/${prodcode}`)
  redirect('/products')
}