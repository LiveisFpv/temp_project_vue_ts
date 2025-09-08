import { API_BASE_URL, FRONTEND_BASE_URL } from '@/config'
import type {
  TokenResReq,
  UserLoginRequest,
  UserRegisterRequest,
  UserResponse,
  ErrorResponse,
} from './types'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

async function fetchJson<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; response: Response }> {
  const url = `${API_BASE_URL}${path}`
  const resp = await fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const contentType = resp.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await resp.json() : (undefined as unknown as T)
  if (!resp.ok) {
    const err: ErrorResponse = (payload as any) || { error: resp.statusText }
    throw new Error(err.error || resp.statusText)
  }
  return { data: payload as T, response: resp }
}

export async function apiLogin(body: UserLoginRequest): Promise<TokenResReq> {
  const { data } = await fetchJson<TokenResReq>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return data
}

export async function apiRegister(body: UserRegisterRequest): Promise<UserResponse> {
  const { data } = await fetchJson<UserResponse>('/auth/create', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return data
}

export async function apiRefresh(): Promise<TokenResReq> {
  const { data } = await fetchJson<TokenResReq>('/auth/refresh', { method: 'POST' })
  return data
}

export async function apiLogout(): Promise<void> {
  await fetchJson('/auth/logout', { method: 'POST' })
}

export async function apiAuthenticate(accessToken: string): Promise<UserResponse> {
  const { data } = await fetchJson<UserResponse>('/auth/authenticate', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return data
}

export async function apiValidate(accessToken: string): Promise<void> {
  await fetchJson('/auth/validate', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
}

export function getOAuthUrl(
  provider: 'google' | 'yandex' | 'vk' = 'google',
  redirect_url = FRONTEND_BASE_URL,
): string {
  return `${API_BASE_URL}/oauth/${provider}?redirect_url=${encodeURIComponent(redirect_url)}`
}
