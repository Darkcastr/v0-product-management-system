'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import Link from 'next/link'
import { createProduct, updateProduct } from '@/app/products/actions'
import { ProductFormState } from '@/app/products/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

type Product = {
  prodcode: string
  prodname: string | null
  unit: string | null
  standardprice: number | null
  reorderlevel: number | null
}

type Props =
  | { mode: 'create'; product?: never }
  | { mode: 'edit'; product: Product }

const UNITS = [
  { value: 'pc', label: 'pc — Piece' },
  { value: 'ea', label: 'ea — Each' },
  { value: 'mtr', label: 'mtr — Meter' },
  { value: 'pkg', label: 'pkg — Package' },
  { value: 'ltr', label: 'ltr — Liter' },
]

function SubmitButton({ mode }: { mode: 'create' | 'edit' }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {pending
        ? mode === 'create' ? 'Adding...' : 'Saving...'
        : mode === 'create' ? 'Add Product' : 'Save Changes'}
    </Button>
  )
}

export function ProductForm({ mode, product }: Props) {
  const action = mode === 'create'
    ? createProduct
    : updateProduct.bind(null, product.prodcode)

  const [state, formAction] = useActionState<ProductFormState, FormData>(
    action,
    {}
  )

  return (
    <form action={formAction} className="space-y-6">
      {state.errors?.general && (
        <div className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {state.errors.general.join(', ')}
        </div>
      )}

      {/* Product Code — only editable when creating */}
      <div className="space-y-2">
        <Label htmlFor="prodcode">
          Product Code <span className="text-red-500">*</span>
        </Label>
        {mode === 'create' ? (
          <>
            <Input
              id="prodcode"
              name="prodcode"
              placeholder="e.g. AD0001"
              maxLength={6}
              className={state.errors?.prodcode ? 'border-red-500' : ''}
              defaultValue=""
            />
            {state.errors?.prodcode && (
              <p className="text-sm text-red-500">{state.errors.prodcode.join(', ')}</p>
            )}
            <p className="text-xs text-gray-500">Max 6 characters. Will be uppercased automatically.</p>
          </>
        ) : (
          <Input
            id="prodcode"
            value={product.prodcode}
            disabled
            className="bg-gray-50 text-gray-500"
          />
        )}
      </div>

      {/* Product Name */}
      <div className="space-y-2">
        <Label htmlFor="prodname">
          Product Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="prodname"
          name="prodname"
          placeholder="e.g. Toshiba Canvio 1 TB"
          maxLength={30}
          className={state.errors?.prodname ? 'border-red-500' : ''}
          defaultValue={product?.prodname ?? ''}
        />
        {state.errors?.prodname && (
          <p className="text-sm text-red-500">{state.errors.prodname.join(', ')}</p>
        )}
        <p className="text-xs text-gray-500">Max 30 characters.</p>
      </div>

      {/* Unit */}
      <div className="space-y-2">
        <Label htmlFor="unit">
          Unit <span className="text-red-500">*</span>
        </Label>
        <Select name="unit" defaultValue={product?.unit ?? ''}>
          <SelectTrigger className={state.errors?.unit ? 'border-red-500' : ''}>
            <SelectValue placeholder="Select a unit" />
          </SelectTrigger>
          <SelectContent>
            {UNITS.map((u) => (
              <SelectItem key={u.value} value={u.value}>
                {u.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {state.errors?.unit && (
          <p className="text-sm text-red-500">{state.errors.unit.join(', ')}</p>
        )}
      </div>

      {/* Standard Price */}
      <div className="space-y-2">
        <Label htmlFor="standardPrice">Standard Price</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
          <Input
            id="standardPrice"
            name="standardPrice"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            className={`pl-7 ${state.errors?.standardPrice ? 'border-red-500' : ''}`}
            defaultValue={product?.standardprice ?? ''}
          />
        </div>
        {state.errors?.standardPrice && (
          <p className="text-sm text-red-500">{state.errors.standardPrice.join(', ')}</p>
        )}
      </div>

      {/* Reorder Level */}
      <div className="space-y-2">
        <Label htmlFor="reorderLevel">Reorder Level</Label>
        <Input
          id="reorderLevel"
          name="reorderLevel"
          type="number"
          min="0"
          placeholder="e.g. 10"
          className={state.errors?.reorderLevel ? 'border-red-500' : ''}
          defaultValue={product?.reorderlevel ?? ''}
        />
        {state.errors?.reorderLevel && (
          <p className="text-sm text-red-500">{state.errors.reorderLevel.join(', ')}</p>
        )}
        <p className="text-xs text-gray-500">Minimum stock level before reordering.</p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <SubmitButton mode={mode} />
        <Link href="/products">
          <Button type="button" variant="outline">Cancel</Button>
        </Link>
      </div>
    </form>
  )
}