import axios from 'axios'
import { getAccessToken } from './storage'

// Android emulator: use 10.0.2.2 (special alias for host machine's localhost)
// Real Android device / Expo Go: use your machine's LAN IP (run ipconfig)
// iOS simulator: use localhost
export const API_BASE_URL = 'http://10.0.2.2:4000/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(async (config) => {
  const token = await getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
