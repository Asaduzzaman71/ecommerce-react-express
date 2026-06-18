import { apiClient } from '@/lib/api-client'
import type { AuthResponse, LoginRequest, RegisterRequest } from '@ecommerce/types'

export async function login(body: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post('/auth/login', body)
  return data.data
}

export async function register(body: RegisterRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post('/auth/register', body)
  return data.data
}

export async function getMe() {
  const { data } = await apiClient.get('/auth/me')
  return data.data
}

export async function logout() {
  await apiClient.post('/auth/logout')
}
