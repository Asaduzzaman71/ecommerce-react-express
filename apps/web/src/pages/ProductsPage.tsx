import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { useProducts, useCategories } from '@/features/products/hooks/useProducts'
import { useDebounce } from '@/hooks/useDebounce'
import type { ProductFilters } from '@ecommerce/types'

export default function ProductsPage() {
  const [filters, setFilters] = useState<ProductFilters>({ page: 1, limit: 12 })
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const activeFilters = { ...filters, search: debouncedSearch || undefined }
  const { data, isLoading } = useProducts(activeFilters)
  const { data: categories } = useCategories()

  const sortOptions = [
    { label: 'Newest', value: 'newest' },
    { label: 'Price: Low', value: 'price_asc' },
    { label: 'Price: High', value: 'price_desc' },
    { label: 'Top rated', value: 'rating' },
  ] as const

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Products</h1>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {sortOptions.map((opt) => (
            <Button
              key={opt.value}
              variant={filters.sortBy === opt.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilters((f) => ({ ...f, sortBy: opt.value, page: 1 }))}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {categories && categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Badge
            variant={!filters.categoryId ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setFilters((f) => ({ ...f, categoryId: undefined, page: 1 }))}
          >
            All
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={filters.categoryId === cat.id ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setFilters((f) => ({ ...f, categoryId: cat.id, page: 1 }))}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      )}

      <ProductGrid products={data?.data ?? []} isLoading={isLoading} />

      {data && data.totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={filters.page === 1}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
          >
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={filters.page === data.totalPages}
            onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
