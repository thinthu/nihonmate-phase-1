import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { BookOpen, Camera, LayoutDashboard, LogOut, Map, Menu, MessageCircle, Mic, Settings, User, X } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { useUi } from '@/store/ui'
import { useMe } from '@/hooks/useMe'
import { useT, type Key } from '@/i18n'
import { api } from '@/services/api'
import { Button } from '@/components/ui'

export const NAV: { to: string; key: Key; icon: typeof Map }[] = [
  { to: '/app', key: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/app/dictionary', key: 'nav.dictionary', icon: BookOpen },
  { to: '/app/scanner', key: 'nav.scanner', icon: Camera },
  { to: '/app/voice', key: 'nav.voice', icon: Mic },
  { to: '/app/map', key: 'nav.map', icon: Map },
  { to: '/app/assistant', key: 'nav.assistant', icon: MessageCircle },
]

export default function AppLayout() {
  const { t, err } = useT()
  const token = useAuth((s) => s.accessToken)
  const clear = useAuth((s) => s.clear)
  const refreshToken = useAuth((s) => s.refreshToken)
  const setLang = useUi((s) => s.setLang)
  const setTheme = useUi((s) => s.setTheme)
  const me = useMe()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  const qc = useQueryClient()

  useEffect(() => setOpen(false), [loc.pathname])
  // Adopt the saved preferences from the account once they load.
  useEffect(() => {
    if (me.data) { setLang(me.data.preferences.interfaceLanguage); setTheme(me.data.preferences.theme) }
  }, [me.data, setLang, setTheme])

  if (!token) return <Navigate to="/login" replace state={{ from: loc.pathname }} />

  const signOut = async () => {
    try { if (refreshToken) await api('/api/auth/logout', { method: 'POST', json: { refreshToken } }) } catch { /* token is cleared either way */ }
    clear(); qc.clear(); nav('/')
  }

  const link = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium transition-colors ${isActive ? 'bg-shu-tint text-shu dark:bg-shu/15' : 'text-sumi-soft hover:bg-washi-deep dark:text-sumi-faint dark:hover:bg-night-line'}`

  const menu = (
    <nav className="flex h-full flex-col gap-1 p-4" aria-label="Main">
      <div className="mb-6 flex items-center gap-2 px-2 pt-2">
        <span className="inline-block h-6 w-6 rounded-full bg-shu" aria-hidden />
        <span className="font-display text-xl font-bold">NihonMate</span>
      </div>
      {NAV.map(({ to, key, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/app'} className={link}><Icon size={18} />{t(key)}</NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-sumi/10 pt-4 dark:border-night-line">
        <NavLink to="/app/profile" className={link}><User size={18} />{t('nav.profile')}</NavLink>
        <NavLink to="/app/settings" className={link}><Settings size={18} />{t('nav.settings')}</NavLink>
        <button onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-sumi-soft hover:bg-washi-deep dark:text-sumi-faint dark:hover:bg-night-line">
          <LogOut size={18} />{t('auth.signOut')}
        </button>
      </div>
    </nav>
  )

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-sumi/10 bg-white dark:border-night-line dark:bg-night-card lg:block">{menu}</aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sumi/10 bg-washi/90 px-4 py-2 backdrop-blur dark:border-night-line dark:bg-night/90 lg:hidden">
        <span className="font-display text-lg font-bold">NihonMate</span>
        <Button variant="quiet" aria-label={t('nav.menu')} onClick={() => setOpen(true)} className="px-3"><Menu size={20} /></Button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-sumi/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-night-card">
            <Button variant="quiet" aria-label={t('nav.close')} onClick={() => setOpen(false)} className="absolute right-3 top-3 px-3"><X size={18} /></Button>
            {menu}
          </div>
        </div>
      )}
      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8">
        {me.isError && <p role="alert" className="mb-4 rounded-xl bg-shu-tint p-3 text-sm text-shu">{err(me.error)}</p>}
        <Outlet />
      </main>
    </div>
  )
}
