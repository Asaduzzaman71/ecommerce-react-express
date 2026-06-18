import { useState } from 'react'
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  Image, StyleSheet, ActivityIndicator, Alert,
} from 'react-native'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { formatCurrency } from '@/lib/utils'
import { useProducts } from '@/features/products/hooks/useProducts'
import { useAddToCart } from '@/features/cart/hooks/useCart'
import { useAuthStore } from '@/features/auth/store'
import type { ProductsStackScreenProps } from '@/navigation/types'
import type { Product } from '@ecommerce/types'

export default function ProductsScreen({ navigation }: ProductsStackScreenProps<'ProductsList'>) {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useProducts(search ? { search } : undefined)
  const addToCart = useAddToCart()
  const user = useAuthStore((s) => s.user)

  function handleAddToCart(productId: string) {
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
      { productId, quantity: 1 },
      { onError: () => Alert.alert('Error', 'Failed to add item to cart. Please try again.') },
    )
  }

  const products = data?.data ?? []

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ProductDetail', { slug: item.slug, name: item.name })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.image} />
      {item.stock === 0 && (
        <View style={styles.outOfStockOverlay}>
          <Text style={styles.outOfStockText}>Out of stock</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.category}>{item.category.name}</Text>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatCurrency(item.price)}</Text>
          {item.compareAtPrice && (
            <Text style={styles.comparePrice}>{formatCurrency(item.compareAtPrice)}</Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.addBtn, (item.stock === 0 || addToCart.isPending) && styles.addBtnDisabled]}
          onPress={() => handleAddToCart(item.id)}
          disabled={item.stock === 0 || addToCart.isPending}
        >
          <Text style={styles.addBtnText}>Add to cart</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  )

  return (
    <View style={styles.container}>
      <View style={styles.searchWrap}>
        <TextInput
          style={styles.search}
          placeholder="Search products..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      ) : products.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyText}>No products found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.row2}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchWrap: { padding: spacing.md, paddingBottom: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: fontSize.base,
    color: colors.foreground,
    backgroundColor: colors.white,
  },
  loader: { marginTop: spacing.xl },
  list: { padding: spacing.sm, paddingTop: 0 },
  row2: { gap: spacing.sm },
  card: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    margin: spacing.xs,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '100%', height: 150, backgroundColor: colors.muted },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: { color: colors.white, fontWeight: '600', fontSize: fontSize.sm },
  cardBody: { padding: spacing.sm, gap: 4 },
  category: { fontSize: fontSize.xs, color: colors.mutedForeground, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  price: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  comparePrice: { fontSize: fontSize.xs, color: colors.mutedForeground, textDecorationLine: 'line-through' },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  addBtnDisabled: { opacity: 0.4 },
  addBtnText: { color: colors.primaryForeground, fontSize: fontSize.xs, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: fontSize.lg, color: colors.mutedForeground },
})
