import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/utils'
import { useAddToCart } from '@/features/cart/hooks/useCart'
import type { Product } from '@ecommerce/types'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const addToCart = useAddToCart()
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null

  return (
    <Card className="group overflow-hidden">
      <Link to={`/products/${product.slug}`}>
        <div className="relative overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {discount && (
            <Badge className="absolute left-2 top-2 bg-destructive">-{discount}%</Badge>
          )}
          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Badge variant="secondary">Out of stock</Badge>
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{product.category.name}</p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 font-medium hover:underline">{product.name}</h3>
        </Link>
        <div className="mt-1 flex items-center gap-1">
          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
          <span className="text-xs text-muted-foreground">
            {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="font-semibold">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button
          size="sm"
          className="w-full"
          disabled={product.stock === 0 || addToCart.isPending}
          onClick={() => addToCart.mutate({ productId: product.id, quantity: 1 })}
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {addToCart.isPending ? 'Adding...' : 'Add to cart'}
        </Button>
      </CardFooter>
    </Card>
  )
}
