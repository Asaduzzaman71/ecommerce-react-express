import { Link } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { CartItemRow } from '@/features/cart/components/CartItem'
import { useCartStore } from '@/features/cart/store'
import { formatCurrency } from '@/lib/utils'

export default function CartPage() {
  const { items, clearCart } = useCartStore()
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  const shippingCost = subtotal >= 50 ? 0 : 9.99
  const total = subtotal + shippingCost

  if (items.length === 0) {
    return (
      <div className="container mx-auto flex flex-col items-center justify-center gap-4 px-4 py-24">
        <ShoppingBag className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-2xl font-bold">Your cart is empty</h2>
        <p className="text-muted-foreground">Add some items to get started</p>
        <Button asChild>
          <Link to="/products">Browse products</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Cart ({items.length} items)</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="divide-y">
            {items.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </div>
          <Button variant="ghost" size="sm" className="mt-4 text-muted-foreground" onClick={clearCart}>
            Clear cart
          </Button>
        </div>

        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Shipping</span>
              <span>{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
            </div>
            {shippingCost > 0 && (
              <p className="text-xs text-muted-foreground">
                Free shipping on orders over {formatCurrency(50)}
              </p>
            )}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <Button className="mt-6 w-full" size="lg" asChild>
            <Link to="/checkout">Proceed to checkout</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
