import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, Inbox, Info, X } from 'lucide-react'

/**
 * Lamborghini ERP — dizayn tizimi (2027): Dark luxury (standart) + Light.
 * Ranglar ma'noli tokenlardan olinadi (surface, muted, line ...) — index.css da mavzuga qarab o'zgaradi.
 */

export function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  const variants = {
    // Asosiy amal — oltin
    primary:
      'bg-gradient-to-b from-gold-300 to-gold-500 text-ink-900 shadow-[0_1px_0_rgba(255,255,255,0.4)_inset,0_6px_20px_-8px_rgba(255,200,36,0.6)] hover:brightness-105',
    gold: 'bg-gold-400 text-ink-900 hover:bg-gold-300',
    // Ikkinchi darajali
    secondary: 'bg-surface-3 text-fg ring-1 ring-line hover:ring-line-strong',
    ghost: 'bg-transparent text-fg-2 ring-1 ring-line-strong hover:bg-surface-2',
    danger: 'bg-transparent text-red-700 ring-1 ring-red-300 hover:bg-red-50',
  }
  const sizes = { sm: 'h-8 px-3 text-xs', md: 'h-9 px-3.5 text-sm', lg: 'h-11 px-5 text-sm' }
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${variants[variant] ?? variants.primary} ${sizes[size]} ${className}`}
      {...props}
    />
  )
}

export function Badge({ meta, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${meta?.cls ?? 'bg-surface-3 text-fg-2 ring-line-strong'}`}
    >
      {children ?? meta?.label}
    </span>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex animate-fade-up flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ className = '', children }) {
  return (
    <div
      className={`rounded-2xl bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-line dark:bg-surface/80 dark:shadow-[0_1px_0_rgba(255,255,255,0.04)_inset] ${className}`}
    >
      {children}
    </div>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-fg-2">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

/** Kenglik berilmagan input uslubi — filtrlar qatorida o'z kengligi bilan ishlatiladi. */
export const inputBase =
  'h-9 rounded-xl border border-line-strong bg-surface-2 px-3 text-sm text-fg outline-none transition placeholder:text-faint focus:border-gold-500 focus:ring-2 focus:ring-gold-400/25'

export const inputCls = `w-full ${inputBase}`

export function Modal({ open, title, onClose, children, wide = false }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-end justify-center overflow-y-auto bg-black/60 p-0 backdrop-blur-sm sm:items-start sm:p-4 sm:pt-16"
      onMouseDown={onClose}
    >
      <div
        className={`w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-lg'} animate-fade-up rounded-t-3xl bg-surface shadow-2xl ring-1 ring-line sm:rounded-2xl`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-lg font-semibold text-fg">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted transition hover:bg-surface-3 hover:text-fg" aria-label="Yopish">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function ErrorBox({ message }) {
  if (!message) return null
  return (
    <div className="mb-4 flex gap-2.5 whitespace-pre-line rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{message}</div>
    </div>
  )
}

/** Yuklanish: aylanuvchi g'ildirak o'rniga — sahifa shaklidagi skeleton. */
export function Spinner({ label = 'Yuklanmoqda...' }) {
  return (
    <div className="space-y-3 py-4" role="status" aria-label={label}>
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-24" />
        ))}
      </div>
      <div className="skeleton h-10" />
      <div className="skeleton h-10 opacity-80" />
      <div className="skeleton h-10 opacity-60" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div className={`skeleton ${className}`} />
}

export function Empty({ children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong py-12 text-center text-sm text-muted">
      <Inbox className="h-6 w-6 text-faint" />
      {children}
    </div>
  )
}

// ---------- Toast bildirishnomalari ----------
const ToastContext = createContext({ toast: () => {} })

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const toast = useCallback((text, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setItems((xs) => [...xs, { id, text, type }])
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3800)
  }, [])
  const icons = { success: CheckCircle2, error: AlertTriangle, info: Info }
  const tones = { success: 'text-emerald-800', error: 'text-red-700', info: 'text-gold-500' }
  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
        {items.map((t) => {
          const Icon = icons[t.type] ?? Info
          return (
            <div
              key={t.id}
              className="glass pointer-events-auto flex max-w-md animate-fade-up items-center gap-2.5 rounded-2xl px-4 py-3 text-sm text-fg shadow-2xl ring-1 ring-line-strong"
            >
              <Icon className={`h-4 w-4 shrink-0 ${tones[t.type]}`} />
              {t.text}
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

// ---------- Mavzu (Dark / Light) ----------
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = useCallback(() => {
    const root = document.documentElement
    root.classList.add('theme-transition')
    const next = !root.classList.contains('dark')
    root.classList.toggle('dark', next)
    try {
      localStorage.setItem('lambo-theme', next ? 'dark' : 'light')
    } catch {
      /* localStorage yopiq */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#070707' : '#f5f5f3')
    setDark(next)
    setTimeout(() => root.classList.remove('theme-transition'), 300)
  }, [])
  return { dark, toggle }
}
