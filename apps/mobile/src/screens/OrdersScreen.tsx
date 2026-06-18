import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { useNavigation } from '@react-navigation/native'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { formatCurrency } from '@/lib/utils'
import { apiClient } from '@/lib/api-client'
import { useAuthStore } from '@/features/auth/store'
import { EmptyState } from '@/components/EmptyState'
import type { Order, OrderStatus } from '@ecommerce/types'

const statusColors: Record<OrderStatus, { bg: string; text: string }> = {
  PENDING:    { bg: '#fef9c3', text: '#854d0e' },
  CONFIRMED:  { bg: '#dbeafe', text: '#1e40af' },
  PROCESSING: { bg: '#ede9fe', text: '#5b21b6' },
  SHIPPED:    { bg: '#dcfce7', text: '#14532d' },
  DELIVERED:  { bg: '#d1fae5', text: '#065f46' },
  CANCELLED:  { bg: '#fee2e2', text: '#7f1d1d' },
}

function OrderCard({ order }: { order: Order }) {
  const status = statusColors[order.status]
  const date = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.orderId}>Order #{order.id.slice(-8).toUpperCase()}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: status.bg }]}>
          <Text style={[styles.badgeText, { color: status.text }]}>{order.status}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {order.items.map((item) => (
        <View key={item.id} style={styles.itemRow}>
          <Text style={styles.itemName} numberOfLines={1}>{item.product.name}</Text>
          <Text style={styles.itemQty}>× {item.quantity}</Text>
          <Text style={styles.itemPrice}>{formatCurrency(item.price * item.quantity)}</Text>
        </View>
      ))}

      <View style={styles.divider} />

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{formatCurrency(order.total)}</Text>
      </View>
    </View>
  )
}

export default function OrdersScreen() {
  const user = useAuthStore((s) => s.user)
  const navigation = useNavigation()
  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: () => apiClient.get('/orders').then((r) => r.data.data),
    enabled: !!user,
  })

  if (!user) {
    return (
      <View style={styles.gate}>
        <Text style={styles.gateIcon}>📦</Text>
        <Text style={styles.gateTitle}>Sign in to view orders</Text>
        <Text style={styles.gateDesc}>Your order history will appear here</Text>
        <TouchableOpacity
          style={styles.gateBtn}
          onPress={() => navigation.navigate('AccountTab' as never)}
        >
          <Text style={styles.gateBtnText}>Sign in</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  if (!orders || orders.length === 0) {
    return <EmptyState icon="📦" title="No orders yet" description="Your orders will appear here" />
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <OrderCard order={item} />}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  )
}

const styles = StyleSheet.create({
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  list: { padding: spacing.md, gap: spacing.md, backgroundColor: colors.background },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.sm, backgroundColor: colors.background },
  gateIcon: { fontSize: 56, marginBottom: spacing.sm },
  gateTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.foreground },
  gateDesc: { fontSize: fontSize.sm, color: colors.mutedForeground },
  gateBtn: { marginTop: spacing.md, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: spacing.xl },
  gateBtnText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  orderId: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  date: { fontSize: fontSize.xs, color: colors.mutedForeground, marginTop: 2 },
  badge: { borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: fontSize.xs, fontWeight: '700', letterSpacing: 0.5 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  itemName: { flex: 1, fontSize: fontSize.sm, color: colors.foreground },
  itemQty: { fontSize: fontSize.sm, color: colors.mutedForeground, marginHorizontal: spacing.sm },
  itemPrice: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  totalValue: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
})
