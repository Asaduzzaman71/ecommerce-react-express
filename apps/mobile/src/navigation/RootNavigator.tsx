import { useEffect } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { View, ActivityIndicator } from 'react-native'
import { useAuthStore } from '@/features/auth/store'
import { getAccessToken } from '@/lib/storage'
import { colors } from '@/lib/theme'
import * as authApi from '@/features/auth/api'
import { TabNavigator } from './TabNavigator'

export function RootNavigator() {
  const { isLoading, setUser, clearAuth, setLoading } = useAuthStore()

  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await getAccessToken()
        if (token) {
          const me = await authApi.getMe()
          setUser(me)
        }
      } catch {
        await clearAuth()
      } finally {
        setLoading(false)
      }
    }
    restoreSession()
  }, [])

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    )
  }

  return (
    <NavigationContainer>
      <TabNavigator />
    </NavigationContainer>
  )
}
