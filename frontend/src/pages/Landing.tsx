import { Link, Navigate } from 'react-router-dom'
import { useT } from '@/i18n'
import { useAuth } from '@/store/auth'
import LangSwitch from '@/components/LangSwitch'

export default function Landing() {
  const { t } = useT()
  if (useAuth((s) => s.accessToken)) return <Navigate to="/app" replace />
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-6">
      <header className="flex items-center justify-between py-6">
        <span className="flex items-center gap-2 font-display text-xl font-bold"><span className="inline-block h-6 w-6 rounded-full bg-shu" aria-hidden />{t('app.name')}</span>
        <LangSwitch />
      </header>
      <main className="flex flex-1 flex-col justify-center gap-8 pb-24">
        <p className="font-display text-7xl font-bold text-shu sm:text-9xl" lang="ja" aria-hidden>日本</p>
        <div className="max-w-xl space-y-4">
          <h1 className="font-display text-4xl font-bold sm:text-5xl">{t('landing.headline')}</h1>
          <p className="text-lg text-sumi-soft dark:text-sumi-faint">{t('landing.body')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/register" className="inline-flex min-h-12 items-center rounded-xl bg-shu px-7 font-medium text-white hover:bg-shu-hover">{t('landing.cta')}</Link>
          <Link to="/login" className="inline-flex min-h-12 items-center rounded-xl border border-sumi/20 px-7 font-medium hover:bg-washi-deep dark:border-night-line dark:hover:bg-night-line">{t('landing.have')}</Link>
        </div>
      </main>
    </div>
  )
}
