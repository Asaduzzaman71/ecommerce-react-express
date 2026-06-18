import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store'
import * as api from '../api'
import type { LoginRequest, RegisterRequest } from '@ecommerce/types'

export function useLogin() {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (body: LoginRequest) => api.login(body),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens)
      navigate(data.user.role === 'ADMIN' ? '/admin' : '/')
    },
  })
}

export function useRegister() {
  const { setAuth } = useAuthStore()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (body: RegisterRequest) => api.register(body),
    onSuccess: (data) => {
      setAuth(data.user, data.tokens)
      navigate('/')
    },
  })
}

export function useLogout() {
  const { logout } = useAuthStore()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: api.logout,
    onSettled: () => {
      logout()
      queryClient.clear()
      navigate('/login')
    },
  })
}

export function useMe() {
  const accessToken = useAuthStore((s) => s.accessToken)
  return useQuery({
    queryKey: ['me'],
    queryFn: api.getMe,
    enabled: !!accessToken,
  })
}
