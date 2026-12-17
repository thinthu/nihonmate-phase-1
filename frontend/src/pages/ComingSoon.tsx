import { Link, useLocation } from 'react-router-dom'
import { useT } from '@/i18n'
import { PHASE } from './Dashboard'
import { Card } from '@/components/ui'

export default function ComingSoon() {
  const { t } = useT()
  const { pathname } = useLocation()
  return (
    <Card className="mx-auto mt-8 max-w-lg text-center">
      <h1 className="font-display text-2xl font-bold">{t('soon.title')}</h1>
      <p className="mt-3 text-sumi-soft dark:text-sumi-faint">{t('soon.body', { n: PHASE[pathname] ?? '?' })}</p>
      <Link to="/app" className="mt-6 inline-block font-medium text-shu underline">{t('soon.back')}</Link>
    </Card>
  )
}
