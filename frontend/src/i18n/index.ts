import { useUi } from '@/store/ui'
import type { Lang } from '@/types/api'
import { en, ja, my, type Key } from './dictionaries'
import { ApiError } from '@/services/api'

const dicts: Record<Lang, Record<Key, string>> = { en, ja, my }

export function translate(lang: Lang, key: Key, vars?: Record<string, string | number>): string {
  let s = dicts[lang][key] ?? en[key]
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  return s
}

export function errorMessage(lang: Lang, e: unknown): string {
  if (e instanceof ApiError) {
    const key = `err.${e.code}` as Key
    return key in en ? translate(lang, key) : translate(lang, 'err.generic')
  }
  return translate(lang, 'err.generic')
}

export function useT() {
  const lang = useUi((s) => s.lang)
  return {
    lang,
    t: (key: Key, vars?: Record<string, string | number>) => translate(lang, key, vars),
    err: (e: unknown) => errorMessage(lang, e),
  }
}
export type { Key }
