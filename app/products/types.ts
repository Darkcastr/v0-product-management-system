export type ProductFormState = {
  errors?: {
    prodcode?: string[]
    prodname?: string[]
    unit?: string[]
    standardPrice?: string[]
    reorderLevel?: string[]
    general?: string[]
  }
  message?: string
}