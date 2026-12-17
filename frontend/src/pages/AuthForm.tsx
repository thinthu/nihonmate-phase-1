import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/services/api'
import { useAuth } from '@/store/auth'
import { useT } from '@/i18n'
import { Button, Card, Field } from '@/components/ui'
import LangSwitch from '@/components/LangSwitch'
import type { TokenPair } from '@/types/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validate(mode: 'login' | 'register', v: { email: string; password: string; displayName: string }) {
  const errors: Partial<Record<'email' | 'password' | 'displayName', string>> = {}
  if (!EMAIL_RE.test(v.email.trim())) errors.email = 'email'
  if (mode === 'register' && (v.password.length < 8 || v.password.length > 72)) errors.password = 'length'
  if (mode === 'login' && !v.password) errors.password = 'required'
  if (mode === 'register' && !v.displayName.trim()) errors.displayName = 'required'
  return errors
}

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { t, err } = useT()
  const nav = useNavigate()
  const loc = useLocation()
  const setTokens = useAuth((s) => s.setTokens)
  const qc = useQueryClient()
  const [v, setV] = useState({ email: '', password: '', displayName: '' })
  const [fieldErrors, setFieldErrors] = useState<ReturnType<typeof validate>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const msg = (k?: string) => k === 'email' ? t('auth.email') + ' ✕' : k === 'length' ? t('auth.passwordHint') : k ? '✕' : undefined

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(mode, v)
    setFieldErrors(errs); setFormError(null)
    if (Object.keys(errs).length) return
    setBusy(true)
    try {
      const body = mode === 'login' ? { email: v.email, password: v.password } : v
      const pair = await api<TokenPair>(`/api/auth/${mode}`, { method: 'POST', json: body })
      setTokens(pair); qc.clear()
      nav((loc.state as { from?: string } | null)?.from ?? '/app', { replace: true })
    } catch (e2) {
      if (e2 instanceof ApiError && e2.fields) setFieldErrors(Object.fromEntries(Object.keys(e2.fields).map((k) => [k, 'server'])))
      setFormError(err(e2))
    } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-10">
      <div className="flex items-center justify-between">
        <Link to="/" className="font-display text-xl font-bold">NihonMate</Link>
        <LangSwitch />
      </div>
      <Card>
        <h1 className="font-display text-2xl font-bold">{mode === 'login' ? t('auth.signIn') : t('auth.signUp')}</h1>
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {mode === 'register' && (
            <Field label={t('auth.displayName')} name="displayName" autoComplete="nickname" value={v.displayName}
              onChange={(e) => setV({ ...v, displayName: e.target.value })} error={msg(fieldErrors.displayName)} maxLength={80} />
          )}
          <Field label={t('auth.email')} name="email" type="email" autoComplete="email" value={v.email}
            onChange={(e) => setV({ ...v, email: e.target.value })} error={msg(fieldErrors.email)} />
          <Field label={t('auth.password')} name="password" type="password" value={v.password}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            onChange={(e) => setV({ ...v, password: e.target.value })} error={msg(fieldErrors.password)}
            hint={mode === 'register' ? t('auth.passwordHint') : undefined} />
          {formError && <p role="alert" className="rounded-xl bg-shu-tint p-3 text-sm text-shu dark:bg-shu/15">{formError}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? (mode === 'login' ? t('auth.signingIn') : t('auth.creating')) : (mode === 'login' ? t('auth.signIn') : t('auth.signUp'))}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-sumi-soft dark:text-sumi-faint">
          {mode === 'login' ? t('auth.noAccount') : t('auth.haveAccount')}{' '}
          <Link className="font-medium text-shu underline" to={mode === 'login' ? '/register' : '/login'}>
            {mode === 'login' ? t('auth.signUp') : t('auth.signIn')}
          </Link>
        </p>
      </Card>
    </div>
  )
}
