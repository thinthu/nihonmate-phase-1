import { Link } from 'react-router-dom'
import { NAV } from '@/layouts/AppLayout'
import { useMe } from '@/hooks/useMe'
import { useT } from '@/i18n'
import { Card } from '@/components/ui'

// Honest status: only modules that exist are "Available". Update PHASE as each phase ships.
export const PHASE: Record<string, number | null> = {
  '/app': null, '/app/dictionary': 2, '/app/scanner': 4, '/app/voice': 4, '/app/map': 5, '/app/assistant': 6,
}

export default function Dashboard() {
  const { t } = useT()
  const { data: me, isLoading } = useMe()
  if (isLoading || !me) return <p className="text-sumi-soft">{t('common.loading')}</p>
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">{t('dash.welcome', { name: me.displayName })}</h1>
        <p className="mt-1 text-sumi-soft dark:text-sumi-faint">{t('dash.subtitle')}</p>
      </div>
      <Card>
        <h2 className="font-display text-lg font-bold">{t('dash.account')}</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-sumi-soft dark:text-sumi-faint">{t('auth.email')}</dt><dd className="mt-0.5 break-all font-medium">{me.email}</dd></div>
          <div><dt className="text-sumi-soft dark:text-sumi-faint">{t('dash.level')}</dt><dd className="mt-0.5 font-medium">{t(`level.${me.jlptLevel}`)}</dd></div>
          <div><dt className="text-sumi-soft dark:text-sumi-faint">{t('dash.language')}</dt><dd className="mt-0.5 font-medium">{t(`lang.${me.nativeLanguage}`)}</dd></div>
        </dl>
      </Card>
      <section>
        <h2 className="font-display text-lg font-bold">{t('dash.modules')}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {NAV.filter((n) => n.to !== '/app').map(({ to, key, icon: Icon }) => (
            <li key={to}>
              <Link to={to} className="flex min-h-16 items-center gap-4 rounded-xl2 border border-sumi/10 bg-white p-4 hover:border-shu/40 dark:border-night-line dark:bg-night-card">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-sakura text-shu dark:bg-shu/15"><Icon size={20} /></span>
                <span className="flex-1">
                  <span className="block font-medium">{t(key)}</span>
                  <span className="block text-sm text-sumi-soft dark:text-sumi-faint">{t('dash.phase', { n: PHASE[to] ?? 0 })}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-sm text-sumi-soft dark:text-sumi-faint">{t('dash.stats')}</p>
    </div>
  )
}
