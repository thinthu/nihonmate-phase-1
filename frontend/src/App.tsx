import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppLayout from '@/layouts/AppLayout'
import Landing from '@/pages/Landing'
import AuthForm from '@/pages/AuthForm'
import Dashboard from '@/pages/Dashboard'
import ComingSoon from '@/pages/ComingSoon'
import Profile from '@/pages/Profile'
import Settings from '@/pages/Settings'
import { Toaster } from '@/components/ui'
import { applyTheme, useUi } from '@/store/ui'

export default function App() {
  const { theme, lang } = useUi()
  useEffect(() => {
    applyTheme(theme)
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => theme === 'system' && applyTheme('system')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [theme])
  useEffect(() => { document.documentElement.lang = lang }, [lang])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/register" element={<AuthForm mode="register" />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Routes>
      <Toaster />
    </BrowserRouter>
  )
}
