import { useAuth } from '@/store/auth'
import type { ApiErrorBody, TokenPair } from '@/types/api'

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string> | null) {
    super(message)
  }
}

let refreshing: Promise<boolean> | null = null

async function tryRefresh(): Promise<boolean> {
  const { refreshToken, setTokens, clear } = useAuth.getState()
  if (!refreshToken) return false
  refreshing ??= fetch('/api/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (r) => {
      if (!r.ok) { clear(); return false }
      setTokens((await r.json()) as TokenPair)
      return true
    })
    .catch(() => false)
    .finally(() => { refreshing = null })
  return refreshing
}

export async function api<T>(path: string, init: RequestInit & { json?: unknown } = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers)
  const token = useAuth.getState().accessToken
  if (token) headers.set('Authorization', `Bearer ${token}`)
  let body = init.body
  if (init.json !== undefined) { headers.set('Content-Type', 'application/json'); body = JSON.stringify(init.json) }

  let res: Response
  try {
    res = await fetch(path, { ...init, headers, body })
  } catch {
    throw new ApiError(0, 'NETWORK', 'Network unreachable')
  }

  if (res.status === 401 && retry && token && !path.startsWith('/api/auth/') && (await tryRefresh())) {
    return api<T>(path, init, false)
  }
  if (!res.ok) {
    let err: Partial<ApiErrorBody> = {}
    try { err = await res.json() } catch { /* non-JSON error body */ }
    if (res.status === 401 && token) useAuth.getState().clear()
    throw new ApiError(res.status, err.code ?? `HTTP_${res.status}`, err.message ?? res.statusText, err.fields)
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}
