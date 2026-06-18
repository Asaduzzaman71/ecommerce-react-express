import {
  View, Text, FlatList, Image, TouchableOpacity, StyleSheet,
} from 'react-native'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { formatCurrency } from '@/lib/utils'
import { useCart, useUpdateCartItem, useRemoveCartItem, useClearCart } from '@/features/cart/hooks/useCart'
import { useAuthStore } from '@/features/auth/store'
import { LoadingSpinner } from '@/components/LoadingSpinner'
import { EmptyState } from '@/components/EmptyState'
import type { CartStackScreenProps } from '@/navigation/types'
import type { ApiCartItem } from '@/features/cart/hooks/useCart'

function CartItemRow({ item }: { item: ApiCartItem }) {
  const update = useUpdateCartItem()
  const remove = useRemoveCartItem()

  return (
    <View style={styles.item}>
      <Image source={{ uri: item.product.imageUrl }} style={styles.itemImage} />
      <View style={styles.itemBody}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>
          <TouchableOpacity onPress={() => remove.mutate(item.id)} disabled={remove.isPending}>
            <Text style={styles.removeBtn}>✕</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.itemPrice}>{formatCurrency(item.product.price)}</Text>
        <View style={styles.qtyRow}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => update.mutate({ itemId: item.id, quantity: item.quantity - 1 })}
            disabled={item.quantity <= 1 || update.isPending}
          >
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyVal}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => update.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
            disabled={item.quantity >= item.product.stock || update.isPending}
          >
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
          <Text style={styles.itemTotal}>{formatCurrency(item.product.price * item.quantity)}</Text>
        </View>
      </View>
    </View>
  )
}

export default function CartScreen({ navigation }: CartStackScreenProps<'CartList'>) {
  const user = useAuthStore((s) => s.user)
  const { data: cart, isLoading } = useCart()
  const clearCart = useClearCart()

  if (!user) {
    return (
      <View style={styles.gate}>
        <Text style={styles.gateIcon}>🛒</Text>
        <Text style={styles.gateTitle}>Sign in to view your cart</Text>
        <Text style={styles.gateDesc}>Your saved items will appear here</Text>
        <TouchableOpacity
          style={styles.gateBtn}
          onPress={() => navigation.getParent()?.navigate('AccountTab' as never)}
        >
          <Text style={styles.gateBtnText}>Sign in</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (isLoading) return <LoadingSpinner />

  const items = cart?.items ?? []
  const subtotal = cart?.subtotal ?? 0
  const shippingCost = subtotal >= 50 ? 0 : 9.99
  const total = subtotal + shippingCost

  if (items.length === 0) {
    return <EmptyState icon="🛒" title="Your cart is empty" description="Add some products to get started" />
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CartItemRow item={item} />}
        ItemSeparatorComponent={() => <View style={styles.divider} />}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={() => clearCart.mutate()}
            disabled={clearCart.isPending}
          >
            <Text style={styles.clearBtnText}>Clear cart</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Shipping</Text>
          <Text style={styles.summaryValue}>{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => navigation.navigate('Checkout')}>
          <Text style={styles.checkoutBtnText}>Proceed to checkout</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md },
  divider: { height: 1, backgroundColor: colors.border },
  item: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.md, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  itemImage: { width: 72, height: 72, borderRadius: radius.sm, backgroundColor: colors.muted },
  itemBody: { flex: 1, gap: 4 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  itemName: { flex: 1, fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  removeBtn: { fontSize: fontSize.sm, color: colors.mutedForeground, padding: 2 },
  itemPrice: { fontSize: fontSize.sm, color: colors.mutedForeground },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  qtyBtn: { width: 28, height: 28, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.muted },
  qtyBtnText: { fontSize: fontSize.base, fontWeight: '600', color: colors.foreground },
  qtyVal: { fontSize: fontSize.base, fontWeight: '600', color: colors.foreground, minWidth: 20, textAlign: 'center' },
  itemTotal: { marginLeft: 'auto', fontSize: fontSize.sm, fontWeight: '700', color: colors.foreground },
  clearBtn: { alignSelf: 'center', paddingVertical: spacing.sm, marginTop: spacing.sm },
  clearBtnText: { fontSize: fontSize.sm, color: colors.mutedForeground },
  summary: { padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.white, gap: spacing.sm },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: fontSize.sm, color: colors.mutedForeground },
  summaryValue: { fontSize: fontSize.sm, color: colors.foreground },
  totalLabel: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  totalValue: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  checkoutBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 14, alignItems: 'center', marginTop: spacing.xs },
  checkoutBtnText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm, backgroundColor: colors.background },
  gateIcon: { fontSize: 56, marginBottom: spacing.sm },
  gateTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.foreground },
  gateDesc: { fontSize: fontSize.sm, color: colors.mutedForeground },
  gateBtn: { marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.xl },
  gateBtnText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
})
