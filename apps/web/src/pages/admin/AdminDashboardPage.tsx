import { useQuery } from '@tanstack/react-query'
import { Package, Tag, ShoppingBag } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { apiClient } from '@/lib/api-client'

export default function AdminDashboardPage() {
  const { data: products } = useQuery({
    queryKey: ['admin', 'products-count'],
    queryFn: () => apiClient.get('/products?limit=1').then((r) => r.data.data.total),
  })

  const { data: categories } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: () => apiClient.get('/products/categories').then((r) => r.data.data),
  })

  const stats = [
    { label: 'Total Products', value: products ?? '—', icon: Package },
    { label: 'Categories', value: categories?.length ?? '—', icon: Tag },
    { label: 'Orders', value: '—', icon: ShoppingBag },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
