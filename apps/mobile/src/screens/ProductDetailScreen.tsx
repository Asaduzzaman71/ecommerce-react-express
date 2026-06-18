import { useState } from 'react'
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { formatCurrency } from '@/lib/utils'
import { useProduct } from '@/features/products/hooks/useProducts'
import { useAddToCart } from '@/features/cart/hooks/useCart'
import { useAuthStore } from '@/features/auth/store'
import type { ProductsStackScreenProps } from '@/navigation/types'

export default function ProductDetailScreen({ route, navigation }: ProductsStackScreenProps<'ProductDetail'>) {
  const { slug } = route.params
  const { data: product, isLoading } = useProduct(slug)
  const addToCart = useAddToCart()
  const user = useAuthStore((s) => s.user)
  const [quantity, setQuantity] = useState(1)

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!product) return null

  const handleAddToCart = () => {
    if (!user) {
      Alert.alert(
        'Sign in required',
        'Please sign in to add items to your cart.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign in', onPress: () => navigation.getParent()?.navigate('AccountTab' as never) },
        ],
      )
      return
    }
    addToCart.mutate(
      { productId: product.id, quantity },
      {
        onSuccess: () => Alert.alert('Added to cart', `${product.name} added to your cart.`),
        onError: () => Alert.alert('Error', 'Failed to add item to cart. Please try again.'),
      },
    )
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: product.imageUrl }} style={styles.image} />

        <View style={styles.body}>
          <Text style={styles.category}>{product.category.name}</Text>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            {product.compareAtPrice && (
              <Text style={styles.comparePrice}>{formatCurrency(product.compareAtPrice)}</Text>
            )}
            {product.compareAtPrice && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  -{Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                </Text>
              </View>
            )}
          </View>

          <View style={styles.ratingRow}>
            <Text style={styles.star}>⭐</Text>
            <Text style={styles.ratingText}>
              {product.rating.toFixed(1)} ({product.reviewCount} reviews)
            </Text>
          </View>

          <View style={styles.divider} />

          <Text style={styles.descLabel}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          <View style={styles.stockRow}>
            <Text style={styles.stockLabel}>Stock: </Text>
            <Text style={[styles.stockValue, product.stock === 0 && styles.outOfStock]}>
              {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
            </Text>
          </View>
        </View>
      </ScrollView>

      {product.stock > 0 && (
        <View style={styles.footer}>
          <View style={styles.qty}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQuantity((q) => Math.min(product.stock, q + 1))}
              disabled={quantity >= product.stock}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, addToCart.isPending && styles.addBtnDisabled]}
            onPress={handleAddToCart}
            disabled={addToCart.isPending}
          >
            <Text style={styles.addBtnText}>
              {addToCart.isPending ? 'Adding...' : 'Add to cart'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: 300, backgroundColor: colors.muted },
  body: { padding: spacing.lg, gap: spacing.sm },
  category: { fontSize: fontSize.xs, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.8 },
  name: { fontSize: fontSize['2xl'], fontWeight: '700', color: colors.foreground },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  price: { fontSize: fontSize.xl, fontWeight: '700', color: colors.foreground },
  comparePrice: { fontSize: fontSize.base, color: colors.mutedForeground, textDecorationLine: 'line-through' },
  badge: { backgroundColor: colors.destructive, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: colors.white, fontSize: fontSize.xs, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: { fontSize: 14 },
  ratingText: { fontSize: fontSize.sm, color: colors.mutedForeground },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.xs },
  descLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  description: { fontSize: fontSize.base, color: colors.mutedForeground, lineHeight: 22 },
  stockRow: { flexDirection: 'row', alignItems: 'center' },
  stockLabel: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  stockValue: { fontSize: fontSize.sm, color: colors.success },
  outOfStock: { color: colors.destructive },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  qty: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  qtyBtn: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.muted },
  qtyBtnText: { fontSize: fontSize.lg, color: colors.foreground, fontWeight: '600' },
  qtyValue: { paddingHorizontal: 16, fontSize: fontSize.base, fontWeight: '600', color: colors.foreground },
  addBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  addBtnDisabled: { opacity: 0.6 },
  addBtnText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
})
