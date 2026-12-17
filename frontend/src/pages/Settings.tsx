import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '@/services/api'
import { useMe, useSetMe } from '@/hooks/useMe'
import { useT } from '@/i18n'
import { useAuth } from '@/store/auth'
import { useUi } from '@/store/ui'
import { useToast } from '@/store/toast'
import { Button, Card, ConfirmDialog, Select, Toggle } from '@/components/ui'
import type { Lang, Me, Preferences, Theme } from '@/types/api'

export default function Settings() {
  const { t, err } = useT()
  const { data: me } = useMe()
  const setMe = useSetMe()
  const push = useToast((s) => s.push)
  const { setLang, setTheme } = useUi()
  const clear = useAuth((s) => s.clear)
  const qc = useQueryClient()
  const nav = useNavigate()
  const [confirm, setConfirm] = useState(false)
  if (!me) return <p>{t('common.loading')}</p>

  const patch = async (change: Partial<Preferences>) => {
    try {
      setMe(await api<Me>('/api/users/me/preferences', { method: 'PATCH', json: change }))
      if (change.interfaceLanguage) setLang(change.interfaceLanguage)
      if (change.theme) setTheme(change.theme)
      push('success', t('settings.saved'))
    } catch (e) { push('error', err(e)) }
  }
  const p = me.preferences
  const del = async () => {
    try { await api('/api/users/me', { method: 'DELETE' }); clear(); qc.clear(); push('success', t('settings.deleted')); nav('/') }
    catch (e) { push('error', err(e)); setConfirm(false) }
  }

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="font-display text-3xl font-bold">{t('settings.title')}</h1>
      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">{t('settings.appearance')}</h2>
        <Select label={t('settings.language')} name="lang" value={p.interfaceLanguage} onChange={(e) => patch({ interfaceLanguage: e.target.value as Lang })}>
          {(['en', 'ja', 'my'] as Lang[]).map((l) => <option key={l} value={l}>{t(`lang.${l}`)}</option>)}
        </Select>
        <Select label={t('settings.theme')} name="theme" value={p.theme} onChange={(e) => patch({ theme: e.target.value as Theme })}>
          <option value="system">{t('settings.system')}</option><option value="light">{t('settings.light')}</option><option value="dark">{t('settings.dark')}</option>
        </Select>
      </Card>
      <Card>
        <h2 className="font-display text-lg font-bold">{t('settings.privacy')}</h2>
        <div className="mt-2 divide-y divide-sumi/10 dark:divide-night-line">
          <Toggle label={t('settings.saveHistory')} checked={p.saveHistory} onChange={(v) => patch({ saveHistory: v })} />
          <Toggle label={t('settings.locationHistory')} checked={p.allowLocationHistory} onChange={(v) => patch({ allowLocationHistory: v })} />
          <Toggle label={t('settings.saveAudio')} checked={p.saveAudio} onChange={(v) => patch({ saveAudio: v })} />
          <Toggle label={t('settings.saveImages')} checked={p.saveImages} onChange={(v) => patch({ saveImages: v })} />
          <Toggle label={t('settings.analytics')} checked={p.shareAnonymousAnalytics} onChange={(v) => patch({ shareAnonymousAnalytics: v })} />
        </div>
      </Card>
      <Card className="space-y-3">
        <h2 className="font-display text-lg font-bold">{t('settings.danger')}</h2>
        <p className="text-sm text-sumi-soft dark:text-sumi-faint">{t('settings.dangerBody')}</p>
        <Button variant="danger" onClick={() => setConfirm(true)}>{t('settings.danger')}</Button>
      </Card>
      <ConfirmDialog open={confirm} title={t('settings.deleteConfirm')} body={t('settings.dangerBody')}
        confirmLabel={t('settings.deleteYes')} cancelLabel={t('settings.cancel')} onConfirm={del} onCancel={() => setConfirm(false)} />
    </div>
  )
}
