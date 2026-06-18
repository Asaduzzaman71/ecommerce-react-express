import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { useCart, CART_QUERY_KEY } from '@/features/cart/hooks/useCart'
import { apiClient } from '@/lib/api-client'

const schema = z.object({
  street: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  state: z.string().min(1, 'Required'),
  zip: z.string().min(1, 'Required'),
  country: z.string().min(1, 'Required'),
})

type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const { data: cart } = useCart()
  const qc = useQueryClient()
  const navigate = useNavigate()

  const items = cart?.items ?? []
  const subtotal = cart?.subtotal ?? 0
  const shippingCost = subtotal >= 50 ? 0 : 9.99

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const placeOrder = useMutation({
    mutationFn: (shippingAddress: FormData) =>
      apiClient.post('/orders', { shippingAddress }).then((r) => r.data.data),
    onSuccess: () => {
      qc.setQueryData(CART_QUERY_KEY, (old: any) => old ? { ...old, items: [], subtotal: 0, itemCount: 0 } : old)
      navigate('/orders')
    },
  })

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <form
          className="space-y-4 lg:col-span-2"
          onSubmit={handleSubmit((data) => placeOrder.mutate(data))}
        >
          <Card>
            <CardHeader>
              <CardTitle>Shipping address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(
                [
                  { name: 'street', label: 'Street address', placeholder: '123 Main St' },
                  { name: 'city', label: 'City', placeholder: 'New York' },
                  { name: 'state', label: 'State', placeholder: 'NY' },
                  { name: 'zip', label: 'ZIP code', placeholder: '10001' },
                  { name: 'country', label: 'Country', placeholder: 'United States' },
                ] as const
              ).map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <Input
                    id={field.name}
                    placeholder={field.placeholder}
                    {...register(field.name)}
                  />
                  {errors[field.name] && (
                    <p className="text-xs text-destructive">{errors[field.name]?.message}</p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={placeOrder.isPending}>
            {placeOrder.isPending ? 'Placing order...' : 'Place order'}
          </Button>
        </form>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span>{formatCurrency(item.product.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
              </div>
            </div>
            <Separator className="my-4" />
            <div className="flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(subtotal + shippingCost)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
