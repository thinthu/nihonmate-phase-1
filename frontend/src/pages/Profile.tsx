import { useEffect, useState, type FormEvent } from 'react'
import { api } from '@/services/api'
import { useMe, useSetMe } from '@/hooks/useMe'
import { useT } from '@/i18n'
import { useToast } from '@/store/toast'
import { Button, Card, Field, Select } from '@/components/ui'
import type { JlptLevel, Lang, Me } from '@/types/api'

const LEVELS: JlptLevel[] = ['BEGINNER', 'N5', 'N4', 'N3', 'N2', 'N1', 'ADVANCED']

export default function Profile() {
  const { t, err } = useT()
  const { data: me } = useMe()
  const setMe = useSetMe()
  const push = useToast((s) => s.push)
  const [form, setForm] = useState({ displayName: '', nativeLanguage: 'my' as Lang, jlptLevel: 'BEGINNER' as JlptLevel })
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (me) setForm({ displayName: me.displayName, nativeLanguage: me.nativeLanguage, jlptLevel: me.jlptLevel }) }, [me])

  const save = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true)
    try { setMe(await api<Me>('/api/users/me/profile', { method: 'PATCH', json: form })); push('success', t('profile.saved')) }
    catch (e2) { push('error', err(e2)) } finally { setBusy(false) }
  }
  if (!me) return <p>{t('common.loading')}</p>
  return (
    <div className="max-w-lg space-y-6">
      <h1 className="font-display text-3xl font-bold">{t('profile.title')}</h1>
      <Card>
        <form onSubmit={save} className="space-y-4">
          <Field label={t('auth.displayName')} name="displayName" value={form.displayName} maxLength={80} required
            onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          <Select label={t('profile.nativeLanguage')} name="nativeLanguage" value={form.nativeLanguage}
            onChange={(e) => setForm({ ...form, nativeLanguage: e.target.value as Lang })}>
            {(['my', 'en', 'ja'] as Lang[]).map((l) => <option key={l} value={l}>{t(`lang.${l}`)}</option>)}
          </Select>
          <Select label={t('profile.jlpt')} name="jlptLevel" value={form.jlptLevel}
            onChange={(e) => setForm({ ...form, jlptLevel: e.target.value as JlptLevel })}>
            {LEVELS.map((l) => <option key={l} value={l}>{t(`level.${l}`)}</option>)}
          </Select>
          <Button type="submit" disabled={busy || !form.displayName.trim()}>{t('profile.save')}</Button>
        </form>
      </Card>
    </div>
  )
}
