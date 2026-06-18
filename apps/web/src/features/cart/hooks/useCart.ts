import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/store'
import * as cartApi from '../api'

export interface ApiCartItem {
  id: string
  productId: string
  quantity: number
  product: {
    id: string
    name: string
    price: number
    imageUrl: string
    slug: string
    stock: number
  }
}

export interface ApiCart {
  id: string
  userId: string
  items: ApiCartItem[]
  subtotal: number
  itemCount: number
}

export const CART_QUERY_KEY = ['cart']

export function useCart() {
  const user = useAuthStore((s) => s.user)
  return useQuery<ApiCart>({
    queryKey: CART_QUERY_KEY,
    queryFn: cartApi.getCart,
    enabled: !!user && user.role !== 'ADMIN',
  })
}

export function useAddToCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity: number }) =>
      cartApi.addToCart(productId, quantity),
    onSuccess: (data) => qc.setQueryData(CART_QUERY_KEY, data),
  })
}

export function useUpdateCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.updateCartItem(itemId, quantity),
    onSuccess: (data) => qc.setQueryData(CART_QUERY_KEY, data),
  })
}

export function useRemoveCartItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeCartItem(itemId),
    onSuccess: (data) => qc.setQueryData(CART_QUERY_KEY, data),
  })
}

export function useClearCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: cartApi.clearCart,
    onSuccess: (data) => qc.setQueryData(CART_QUERY_KEY, data),
  })
}
