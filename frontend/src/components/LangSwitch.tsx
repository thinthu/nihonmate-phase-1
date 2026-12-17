import { useUi } from '@/store/ui'
import type { Lang } from '@/types/api'

export default function LangSwitch() {
  const { lang, setLang } = useUi()
  return (
    <div role="group" aria-label="Language" className="inline-flex rounded-xl border border-sumi/15 p-0.5 dark:border-night-line">
      {(['ja', 'en', 'my'] as Lang[]).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} lang={l}
          className={`min-h-10 rounded-[10px] px-3 text-sm ${lang === l ? 'bg-shu text-white' : 'text-sumi-soft hover:bg-washi-deep dark:text-sumi-faint dark:hover:bg-night-line'}`}>
          {l === 'ja' ? '日本語' : l === 'en' ? 'EN' : 'မြန်မာ'}
        </button>
      ))}
    </div>
  )
}
