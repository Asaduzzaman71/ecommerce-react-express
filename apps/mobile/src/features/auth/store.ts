import { create } from 'zustand'
import type { User, AuthTokens } from '@ecommerce/types'
import { saveTokens, removeTokens } from '@/lib/storage'

interface AuthState {
  user: User | null
  isLoading: boolean
  setAuth: (user: User, tokens: AuthTokens) => Promise<void>
  clearAuth: () => Promise<void>
  setUser: (user: User) => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,

  setAuth: async (user, tokens) => {
    await saveTokens(tokens.accessToken, tokens.refreshToken)
    set({ user })
  },

  clearAuth: async () => {
    await removeTokens()
    set({ user: null })
  },

  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
}))
