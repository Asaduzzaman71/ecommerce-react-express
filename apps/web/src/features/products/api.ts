import { apiClient } from '@/lib/api-client'
import type { Product, PaginatedProducts, ProductFilters, Category } from '@ecommerce/types'

export async function getProducts(filters: ProductFilters): Promise<PaginatedProducts> {
  const { data } = await apiClient.get('/products', { params: filters })
  return data.data
}

export async function getProduct(slug: string): Promise<Product> {
  const { data } = await apiClient.get(`/products/${slug}`)
  return data.data
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get('/products/categories')
  return data.data
}
