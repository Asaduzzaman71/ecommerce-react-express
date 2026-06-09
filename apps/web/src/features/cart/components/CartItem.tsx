import { Minus, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { useCartStore } from '../store'
import type { LocalCartItem } from '../store'

interface CartItemProps {
  item: LocalCartItem
}

export function CartItemRow({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore()

  return (
    <div className="flex gap-4 py-4">
      <img
        src={item.product.imageUrl}
        alt={item.product.name}
        className="h-20 w-20 rounded-md object-cover"
      />
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex justify-between">
          <div>
            <p className="font-medium">{item.product.name}</p>
            <p className="text-sm text-muted-foreground">{formatCurrency(item.product.price)}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => removeItem(item.product.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center text-sm">{item.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              disabled={item.quantity >= item.product.stock}
              onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
          <p className="font-medium">{formatCurrency(item.product.price * item.quantity)}</p>
        </div>
      </div>
    </div>
  )
}
