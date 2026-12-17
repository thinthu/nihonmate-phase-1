import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang, Theme } from '@/types/api'

interface UiState {
  lang: Lang
  theme: Theme
  setLang: (l: Lang) => void
  setTheme: (t: Theme) => void
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      lang: 'en',
      theme: 'system',
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'nihonmate-ui' },
  ),
)

export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}
