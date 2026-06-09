export interface Category {
  id: string
  name: string
  slug: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  compareAtPrice?: number
  stock: number
  imageUrl: string
  images: string[]
  category: Category
  categoryId: string
  slug: string
  rating: number
  reviewCount: number
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  search?: string
  sortBy?: 'price_asc' | 'price_desc' | 'newest' | 'rating'
  page?: number
  limit?: number
}

export interface PaginatedProducts {
  data: Product[]
  total: number
  page: number
  limit: number
  totalPages: number
}
