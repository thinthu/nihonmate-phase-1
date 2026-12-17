import { forwardRef, useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { useToast } from '@/store/toast'
import { X } from 'lucide-react'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

export function Button({ variant = 'primary', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'quiet' | 'danger' }) {
  const styles = {
    primary: 'bg-shu text-white hover:bg-shu-hover',
    quiet: 'bg-transparent text-sumi hover:bg-washi-deep dark:text-washi dark:hover:bg-night-line border border-sumi/15 dark:border-night-line',
    danger: 'bg-transparent text-shu border border-shu/40 hover:bg-shu-tint dark:hover:bg-shu/10',
  }[variant]
  return <button {...p} className={cx('inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none', styles, className)} />
}

export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }>(
  function Field({ label, error, hint, id, ...p }, ref) {
    const fid = id ?? `f-${p.name}`
    return (
      <div className="space-y-1.5">
        <label htmlFor={fid} className="block text-sm font-medium">{label}</label>
        <input ref={ref} id={fid} aria-invalid={!!error} aria-describedby={error ? `${fid}-e` : hint ? `${fid}-h` : undefined}
          {...p} className="min-h-11 w-full rounded-xl border border-sumi/20 bg-white px-4 text-base placeholder:text-sumi-faint dark:border-night-line dark:bg-night-card" />
        {error ? <p id={`${fid}-e`} role="alert" className="text-sm text-shu">{error}</p>
          : hint ? <p id={`${fid}-h`} className="text-sm text-sumi-soft dark:text-sumi-faint">{hint}</p> : null}
      </div>
    )
  })

export function Select({ label, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = `s-${p.name ?? label}`
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <select id={id} {...p} className="min-h-11 w-full rounded-xl border border-sumi/20 bg-white px-3 text-base dark:border-night-line dark:bg-night-card">{children}</select>
    </div>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cx('rounded-xl2 border border-sumi/10 bg-white p-6 dark:border-night-line dark:bg-night-card', className)}>{children}</section>
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 py-1">
      <span className="text-sm">{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-9 shrink-0 cursor-pointer accent-[#C9463D]" />
    </label>
  )
}

export function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'}
          className={cx('pointer-events-auto flex max-w-md items-start gap-3 rounded-xl px-4 py-3 text-sm shadow-lg',
            t.kind === 'error' ? 'bg-shu text-white' : 'bg-sumi text-washi dark:bg-washi dark:text-sumi')}>
          <span className="flex-1">{t.text}</span>
          <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="-m-1 p-1"><X size={16} /></button>
        </div>
      ))}
    </div>
  )
}

export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel, onConfirm, onCancel }: {
  open: boolean; title: string; body: string; confirmLabel: string; cancelLabel: string; onConfirm: () => void; onCancel: () => void
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sumi/50 p-4">
      <div ref={dialogRef} role="alertdialog" aria-modal="true" aria-labelledby="dlg-t" aria-describedby="dlg-b"
        className="w-full max-w-sm rounded-xl2 bg-white p-6 dark:bg-night-card">
        <h2 id="dlg-t" className="font-display text-xl font-bold">{title}</h2>
        <p id="dlg-b" className="mt-2 text-sm text-sumi-soft dark:text-sumi-faint">{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="quiet" onClick={onCancel}>{cancelLabel}</Button>
          <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
