import { apiClient } from '@/lib/api-client'

export async function getCart() {
  return apiClient.get('/cart').then((r) => r.data.data)
}

export async function addToCart(productId: string, quantity: number) {
  return apiClient.post('/cart/items', { productId, quantity }).then((r) => r.data.data)
}

export async function updateCartItem(itemId: string, quantity: number) {
  return apiClient.patch(`/cart/items/${itemId}`, { quantity }).then((r) => r.data.data)
}

export async function removeCartItem(itemId: string) {
  return apiClient.delete(`/cart/items/${itemId}`).then((r) => r.data.data)
}

export async function clearCart() {
  return apiClient.delete('/cart').then((r) => r.data.data)
}
