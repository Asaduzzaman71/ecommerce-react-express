import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { formatCurrency } from '@/lib/utils'
import { useCart, CART_QUERY_KEY } from '@/features/cart/hooks/useCart'
import { apiClient } from '@/lib/api-client'
import type { CartStackScreenProps } from '@/navigation/types'

const schema = z.object({
  street: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  state: z.string().min(1, 'Required'),
  zip: z.string().min(1, 'Required'),
  country: z.string().min(1, 'Required'),
})
type FormData = z.infer<typeof schema>

const addressFields = [
  { name: 'street' as const, label: 'Street address', placeholder: '123 Main St' },
  { name: 'city' as const, label: 'City', placeholder: 'New York' },
  { name: 'state' as const, label: 'State', placeholder: 'NY' },
  { name: 'zip' as const, label: 'ZIP code', placeholder: '10001' },
  { name: 'country' as const, label: 'Country', placeholder: 'United States' },
]

export default function CheckoutScreen({ navigation }: CartStackScreenProps<'Checkout'>) {
  const { data: cart } = useCart()
  const qc = useQueryClient()
  const items = cart?.items ?? []
  const subtotal = cart?.subtotal ?? 0
  const shippingCost = subtotal >= 50 ? 0 : 9.99

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { country: 'United States' },
  })

  const placeOrder = useMutation({
    mutationFn: (shippingAddress: FormData) =>
      apiClient.post('/orders', { shippingAddress }).then((r) => r.data.data),
    onSuccess: () => {
      qc.setQueryData(CART_QUERY_KEY, (old: any) =>
        old ? { ...old, items: [], subtotal: 0, itemCount: 0 } : old
      )
      Alert.alert('Order placed!', 'Your order has been placed successfully.', [
        { text: 'View Orders', onPress: () => navigation.getParent()?.navigate('OrdersTab') },
      ])
    },
    onError: () => Alert.alert('Error', 'Failed to place order. Please try again.'),
  })

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Shipping address */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Shipping address</Text>
          <View style={styles.form}>
            {addressFields.map((field) => (
              <View key={field.name} style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                <Controller
                  control={control}
                  name={field.name}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={[styles.input, errors[field.name] && styles.inputError]}
                      placeholder={field.placeholder}
                      placeholderTextColor={colors.mutedForeground}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                    />
                  )}
                />
                {errors[field.name] && <Text style={styles.error}>{errors[field.name]?.message}</Text>}
              </View>
            ))}
          </View>
        </View>

        {/* Order summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order summary</Text>
          {items.map((item) => (
            <View key={item.id} style={styles.summaryRow}>
              <Text style={styles.summaryLabel} numberOfLines={1}>
                {item.product.name} × {item.quantity}
              </Text>
              <Text style={styles.summaryValue}>
                {formatCurrency(item.product.price * item.quantity)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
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
            <Text style={styles.totalValue}>{formatCurrency(subtotal + shippingCost)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.placeBtn, placeOrder.isPending && styles.placeBtnDisabled]}
          onPress={handleSubmit((data) => placeOrder.mutate(data))}
          disabled={placeOrder.isPending}
        >
          <Text style={styles.placeBtnText}>
            {placeOrder.isPending ? 'Placing order...' : 'Place order'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xl },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border },
  cardTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.foreground, marginBottom: spacing.md },
  form: { gap: spacing.md },
  field: { gap: spacing.xs },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: fontSize.base, color: colors.foreground, backgroundColor: colors.background },
  inputError: { borderColor: colors.destructive },
  error: { fontSize: fontSize.xs, color: colors.destructive },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { fontSize: fontSize.sm, color: colors.mutedForeground, flex: 1, marginRight: spacing.sm },
  summaryValue: { fontSize: fontSize.sm, color: colors.foreground },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  totalLabel: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  totalValue: { fontSize: fontSize.base, fontWeight: '700', color: colors.foreground },
  placeBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: 'center' },
  placeBtnDisabled: { opacity: 0.6 },
  placeBtnText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
})
