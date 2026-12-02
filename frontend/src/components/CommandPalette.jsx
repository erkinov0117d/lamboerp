import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CornerDownLeft, Search } from 'lucide-react'

/**
 * Command palette (Ctrl/⌘ + K): sahifalarga va amallarga klaviatura bilan tez o'tish.
 * items: [{ id, label, hint?, icon?, to? , run? }]
 */
export default function CommandPalette({ open, onClose, items }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
      setTimeout(() => inputRef.current?.focus(), 0)
    }
  }, [open])

  const results = useMemo(() => {
    const n = q.trim().toLowerCase()
    return n ? items.filter((i) => `${i.label} ${i.hint ?? ''}`.toLowerCase().includes(n)) : items
  }, [q, items])

  const choose = (item) => {
    onClose()
    if (item.to) navigate(item.to)
    item.run?.()
  }

  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      choose(results[active])
    } else if (e.key === 'Escape') onClose()
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex animate-fade-in items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className="w-full max-w-xl animate-fade-up overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-line-strong"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Buyruqlar paneli"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="h-4 w-4 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKey}
            placeholder="Sahifa yoki amalni qidiring…"
            className="h-14 flex-1 bg-transparent text-[15px] text-fg outline-none placeholder:text-faint"
            aria-label="Qidirish"
          />
          <kbd className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[11px] text-muted ring-1 ring-line">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-muted">Hech narsa topilmadi</li>}
          {results.map((item, i) => {
            const Icon = item.icon
            return (
              <li key={item.id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    i === active ? 'bg-gold-400/15 text-fg' : 'text-fg-2'
                  }`}
                >
                  {Icon && <Icon className={`h-4 w-4 ${i === active ? 'text-gold-500' : 'text-muted'}`} />}
                  <span className="flex-1">{item.label}</span>
                  {item.hint && <span className="text-xs text-faint">{item.hint}</span>}
                  {i === active && <CornerDownLeft className="h-3.5 w-3.5 text-muted" />}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
