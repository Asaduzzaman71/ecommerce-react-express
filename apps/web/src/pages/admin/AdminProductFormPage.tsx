import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { apiClient } from '@/lib/api-client'
import type { Category, Product } from '@ecommerce/types'

const schema = z.object({
  name: z.string().min(1, 'Required'),
  description: z.string().min(1, 'Required'),
  price: z.coerce.number().positive('Must be positive'),
  compareAtPrice: z.coerce.number().positive().optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0, 'Cannot be negative'),
  imageUrl: z.string().url('Must be a valid URL'),
  slug: z.string().min(1, 'Required').regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, hyphens only'),
  categoryId: z.string().min(1, 'Required'),
})

type FormData = z.infer<typeof schema>

export default function AdminProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiClient.get('/products/categories').then((r) => r.data.data as Category[]),
  })

  const { data: product } = useQuery({
    queryKey: ['admin', 'product', id],
    queryFn: () => apiClient.get(`/products/${id}`).then((r) => r.data.data as Product),
    enabled: isEdit,
  })

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? '',
        stock: product.stock,
        imageUrl: product.imageUrl,
        slug: product.slug,
        categoryId: product.categoryId,
      })
    }
  }, [product, reset])

  const nameValue = watch('name')
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setValue('name', value)
    if (!isEdit) {
      setValue('slug', value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))
    }
  }

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, compareAtPrice: data.compareAtPrice || undefined }
      return isEdit
        ? apiClient.patch(`/products/${id}`, payload)
        : apiClient.post('/products', payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] })
      navigate('/admin/products')
    },
  })

  const fields: { name: keyof FormData; label: string; type?: string; placeholder: string }[] = [
    { name: 'name', label: 'Product Name', placeholder: 'Nike Air Max' },
    { name: 'description', label: 'Description', placeholder: 'Product description...' },
    { name: 'price', label: 'Price ($)', type: 'number', placeholder: '99.99' },
    { name: 'compareAtPrice', label: 'Compare At Price ($) — optional', type: 'number', placeholder: '129.99' },
    { name: 'stock', label: 'Stock Quantity', type: 'number', placeholder: '100' },
    { name: 'imageUrl', label: 'Image URL', placeholder: 'https://...' },
    { name: 'slug', label: 'Slug', placeholder: 'nike-air-max' },
  ]

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">{isEdit ? 'Edit Product' : 'Add Product'}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Product Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4">
            {fields.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  type={field.type ?? 'text'}
                  placeholder={field.placeholder}
                  step={field.type === 'number' ? 'any' : undefined}
                  {...register(field.name)}
                  {...(field.name === 'name' ? { onChange: handleNameChange } : {})}
                />
                {errors[field.name] && (
                  <p className="text-xs text-destructive">{errors[field.name]?.message as string}</p>
                )}
              </div>
            ))}

            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                {...register('categoryId')}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select a category</option>
                {categories?.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-destructive">{errors.categoryId.message}</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/admin/products')}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
