import { apiClient } from '@/lib/api-client'
import type { PaginatedProducts, ProductFilters } from '@ecommerce/types'

export async function getProducts(filters?: ProductFilters): Promise<PaginatedProducts> {
  const { data } = await apiClient.get('/products', { params: filters })
  return data.data
}

export async function getProduct(slug: string) {
  const { data } = await apiClient.get(`/products/${slug}`)
  return data.data
}

export async function getCategories() {
  const { data } = await apiClient.get('/products/categories')
  return data.data
}
