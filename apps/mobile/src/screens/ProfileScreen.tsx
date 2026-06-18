import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { useAuthStore } from '@/features/auth/store'

export default function ProfileScreen() {
  const { user, clearAuth } = useAuthStore()

  if (!user) return null

  const initials = user.name
    .split(' ')
    .map((n) => n[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={() => clearAuth()}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: { color: colors.primaryForeground, fontSize: fontSize['2xl'], fontWeight: '700' },
  name: { fontSize: fontSize.lg, fontWeight: '700', color: colors.foreground },
  email: { fontSize: fontSize.sm, color: colors.mutedForeground },
  logoutBtn: {
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.destructive,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: { color: colors.destructive, fontSize: fontSize.base, fontWeight: '600' },
})
