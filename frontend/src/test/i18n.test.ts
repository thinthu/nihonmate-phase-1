import { en, ja, my } from '@/i18n/dictionaries'
import { translate, errorMessage } from '@/i18n'
import { ApiError } from '@/services/api'

describe('i18n', () => {
  it('has the same keys in all three languages and no empty strings', () => {
    const keys = Object.keys(en).sort()
    expect(Object.keys(ja).sort()).toEqual(keys)
    expect(Object.keys(my).sort()).toEqual(keys)
    for (const d of [en, ja, my]) for (const v of Object.values(d)) expect(v.trim()).not.toBe('')
  })
  it('keeps placeholders consistent across languages', () => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
      expect(ph(ja[k])).toBe(ph(en[k]))
      expect(ph(my[k])).toBe(ph(en[k]))
    }
  })
  it('interpolates variables', () => {
    expect(translate('en', 'dash.welcome', { name: 'Aye' })).toBe('Welcome back, Aye')
    expect(translate('ja', 'dash.welcome', { name: 'Aye' })).toContain('Aye')
  })
  it('maps API error codes to translated messages, with a generic fallback', () => {
    expect(errorMessage('ja', new ApiError(401, 'BAD_CREDENTIALS', 'x'))).toBe(ja['err.BAD_CREDENTIALS'])
    expect(errorMessage('en', new ApiError(418, 'TEAPOT', 'x'))).toBe(en['err.generic'])
    expect(errorMessage('en', new ApiError(0, 'NETWORK', 'x'))).toBe(en['err.NETWORK'])
    expect(errorMessage('my', new Error('boom'))).toBe(my['err.generic'])
  })
})
