import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { colors, fontSize, spacing, radius } from '@/lib/theme'
import { useRegister } from '@/features/auth/hooks/useAuth'
import type { AccountStackScreenProps } from '@/navigation/types'

const schema = z.object({
  name: z.string().min(1, 'Required'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Minimum 8 characters'),
})
type FormData = z.infer<typeof schema>

export default function RegisterScreen({ navigation }: AccountStackScreenProps<'Register'>) {
  const register = useRegister()
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = (data: FormData) => {
    register.mutate(data, {
      onError: () => Alert.alert('Registration failed', 'This email may already be in use.'),
    })
  }

  const fields = [
    { name: 'name' as const, label: 'Full name', placeholder: 'John Doe', type: 'default' },
    { name: 'email' as const, label: 'Email', placeholder: 'you@example.com', type: 'email-address' },
    { name: 'password' as const, label: 'Password', placeholder: '••••••••', type: 'default', secure: true },
  ]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>🛍️ Shop</Text>
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start shopping today</Text>
        </View>

        <View style={styles.form}>
          {fields.map((field) => (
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
                    keyboardType={field.type as any}
                    autoCapitalize={field.name === 'name' ? 'words' : 'none'}
                    secureTextEntry={field.secure}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                  />
                )}
              />
              {errors[field.name] && <Text style={styles.error}>{errors[field.name]?.message}</Text>}
            </View>
          ))}

          <TouchableOpacity
            style={[styles.button, register.isPending && styles.buttonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={register.isPending}
          >
            <Text style={styles.buttonText}>{register.isPending ? 'Creating account...' : 'Create account'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  logo: { fontSize: 40, marginBottom: spacing.md },
  title: { fontSize: fontSize['2xl'], fontWeight: '700', color: colors.foreground, marginBottom: spacing.xs },
  subtitle: { fontSize: fontSize.base, color: colors.mutedForeground },
  form: { gap: spacing.md },
  field: { gap: spacing.xs },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.foreground },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: fontSize.base,
    color: colors.foreground,
    backgroundColor: colors.white,
  },
  inputError: { borderColor: colors.destructive },
  error: { fontSize: fontSize.xs, color: colors.destructive },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: colors.primaryForeground, fontSize: fontSize.base, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  footerText: { fontSize: fontSize.sm, color: colors.mutedForeground },
  link: { fontSize: fontSize.sm, color: colors.primary, fontWeight: '600' },
})
