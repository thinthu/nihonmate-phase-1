import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TokenPair } from '@/types/api'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  setTokens: (t: TokenPair) => void
  clear: () => void
}

// Tokens live in localStorage so a reload keeps the session. Trade-off: readable by injected scripts (XSS);
// mitigated by React's escaping, no dangerouslySetInnerHTML, and short-lived (30 min) access tokens.
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: (t) => set({ accessToken: t.accessToken, refreshToken: t.refreshToken }),
      clear: () => set({ accessToken: null, refreshToken: null }),
    }),
    { name: 'nihonmate-auth' },
  ),
)
