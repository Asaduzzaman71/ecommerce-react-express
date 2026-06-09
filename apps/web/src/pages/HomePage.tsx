import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/features/products/components/ProductGrid'
import { useProducts } from '@/features/products/hooks/useProducts'

export default function HomePage() {
  const { data, isLoading } = useProducts({ limit: 8, sortBy: 'newest' })

  return (
    <div>
      <section className="bg-muted py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Discover our latest collection
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Quality products at great prices, delivered to your door.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Button size="lg" asChild>
              <Link to="/products">
                Shop now <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">New arrivals</h2>
          <Button variant="ghost" asChild>
            <Link to="/products">
              View all <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <ProductGrid products={data?.data ?? []} isLoading={isLoading} />
      </section>
    </div>
  )
}
