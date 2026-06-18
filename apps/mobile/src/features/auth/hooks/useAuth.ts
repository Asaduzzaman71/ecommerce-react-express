import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '../store'
import * as authApi from '../api'
import type { LoginRequest, RegisterRequest } from '@ecommerce/types'

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: async (data) => {
      await setAuth(data.user, data.tokens)
    },
  })
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: async (data) => {
      await setAuth(data.user, data.tokens)
    },
  })
}

export function useLogout() {
  const clearAuth = useAuthStore((s) => s.clearAuth)
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: async () => {
      await clearAuth()
    },
  })
}
