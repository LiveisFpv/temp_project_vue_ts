import { ref, computed } from 'vue'
import { apiLogin, apiRegister, apiRefresh, apiLogout, apiAuthenticate } from '@/api/auth'
import type { UserLoginRequest, UserRegisterRequest, UserResponse } from '@/api/types'

const accessToken = ref<string | null>(null)
const user = ref<UserResponse | null>(null)
const isRefreshing = ref(false)

export function useAuth() {
  const isAuthenticated = computed(() => !!accessToken.value)

  async function initialize(): Promise<void> {
    // Try to use an existing token from sessionStorage first
    const stored = sessionStorage.getItem('access_token')
    if (stored) {
      accessToken.value = stored
      try {
        user.value = await apiAuthenticate(stored)
        return
      } catch {
        // token invalid, fall through to refresh
      }
    }
    // Attempt refresh via cookie
    try {
      const refreshed = await apiRefresh()
      setAccessToken(refreshed.access_token)
      user.value = await apiAuthenticate(refreshed.access_token)
    } catch {
      // not logged in
      clear()
    }
  }

  function setAccessToken(token: string) {
    accessToken.value = token
    sessionStorage.setItem('access_token', token)
  }

  function clear() {
    accessToken.value = null
    user.value = null
    sessionStorage.removeItem('access_token')
  }

  async function login(payload: UserLoginRequest): Promise<void> {
    const res = await apiLogin(payload)
    setAccessToken(res.access_token)
    user.value = await apiAuthenticate(res.access_token)
  }

  async function register(payload: UserRegisterRequest): Promise<UserResponse> {
    const created = await apiRegister(payload)
    return created
  }

  async function refreshToken(): Promise<string | null> {
    if (isRefreshing.value) return accessToken.value
    isRefreshing.value = true
    try {
      const res = await apiRefresh()
      setAccessToken(res.access_token)
      return res.access_token
    } catch (e) {
      clear()
      return null
    } finally {
      isRefreshing.value = false
    }
  }

  async function logout(): Promise<void> {
    try {
      await apiLogout()
    } finally {
      clear()
    }
  }

  function getAccessToken(): string | null {
    return accessToken.value
  }

  return {
    // state
    accessToken,
    user,
    isAuthenticated,
    // actions
    initialize,
    login,
    register,
    refreshToken,
    logout,
    getAccessToken,
  }
}

// Helper for making authorized fetch calls with retry-once refresh
export async function fetchWithAuth(
  input: RequestInfo | URL,
  init: RequestInit = {},
  { retryOn401 = true }: { retryOn401?: boolean } = {},
): Promise<Response> {
  const { getAccessToken, refreshToken } = useAuth()
  const token = getAccessToken()
  const merged: RequestInit = {
    credentials: 'include',
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  }

  let resp = await fetch(input, merged)
  if (resp.status === 401 && retryOn401) {
    const newToken = await refreshToken()
    if (newToken) {
      const retriedInit: RequestInit = {
        ...merged,
        headers: {
          ...(merged.headers || {}),
          Authorization: `Bearer ${newToken}`,
        },
      }
      resp = await fetch(input, retriedInit)
    }
  }
  return resp
}
