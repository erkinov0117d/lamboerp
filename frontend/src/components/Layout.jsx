import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Boxes,
  Building2,
  Car,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  FileText,
  Gauge,
  KanbanSquare,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  Users,
  Wrench,
  X,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { MENU, ROLE_LABELS } from '../roles'
import { BrandLogo } from './Brand'
import CommandPalette from './CommandPalette'
import { useTheme } from './ui'

/** Har bir sahifa uchun ikonka (yo'l bo'yicha). */
export const ICONS = {
  '/analytics': BarChart3,
  '/branches': Building2,
  '/staff': Users,
  '/documents': FileText,
  '/kpi': Gauge,
  '/inventory': Boxes,
  '/orders': ClipboardList,
  '/sales': KanbanSquare,
  '/catalog': Car,
  '/service': Wrench,
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export default function Layout() {
  const { user, logout } = useAuth()
  const menu = MENU[user?.role] ?? []
  const location = useLocation()
  const { dark, toggle } = useTheme()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('lambo-sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  const current = menu.find((m) => location.pathname.startsWith(m.to))
  const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || ''
  const initials = fullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  useEffect(() => setMobileOpen(false), [location.pathname])
  useEffect(() => localStorage.setItem('lambo-sidebar', collapsed ? 'collapsed' : 'open'), [collapsed])
  useEffect(() => {
    document.title = current ? `${current.label} · Lamborghini ERP` : 'Lamborghini ERP'
  }, [current])

  // Ctrl/⌘ + K — buyruqlar paneli
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const commands = useMemo(
    () => [
      ...menu.map((m) => ({ id: m.to, label: m.label, hint: 'Sahifa', icon: ICONS[m.to], to: m.to })),
      { id: 'theme', label: dark ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish", hint: 'Mavzu', icon: dark ? Sun : Moon, run: toggle },
      { id: 'logout', label: 'Tizimdan chiqish', hint: 'Akkaunt', icon: LogOut, run: logout },
    ],
    [menu, dark, toggle, logout],
  )

  const nav = (compact) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Asosiy menyu">
      {menu.map((item) => {
        const Icon = ICONS[item.to] ?? FileText
        return (
          <NavLink
            key={item.to}
            to={item.to}
            title={compact ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition ${compact ? 'justify-center px-0' : 'px-3'} ${
                isActive
                  ? 'bg-gradient-to-r from-gold-400/20 to-gold-400/5 text-gold-300 ring-1 ring-gold-400/25'
                  : 'text-stone-400 hover:bg-white/5 hover:text-snow'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gold-400" />}
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!compact && <span className="truncate">{item.label}</span>}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )

  const sidebar = (compact) => (
    <div className="flex h-full flex-col bg-ink-950 text-stone-300 ring-1 ring-white/5">
      <div className={`flex items-center gap-3 py-5 ${compact ? 'justify-center px-2' : 'px-5'}`}>
        <BrandLogo className="h-10 w-auto shrink-0 drop-shadow-[0_0_12px_rgba(255,200,36,0.3)]" />
        {!compact && (
          <div className="min-w-0">
            <div className="text-[13px] font-bold tracking-[0.22em] text-gold-400">LAMBORGHINI</div>
            <div className="text-[11px] text-stone-500">ERP · 2027</div>
          </div>
        )}
      </div>
      {nav(compact)}
      {user && (
        <div className={`border-t border-white/5 p-3 ${compact ? 'flex flex-col items-center gap-2' : ''}`}>
          <div className={`flex items-center gap-3 rounded-xl p-2 ${compact ? 'justify-center' : ''}`}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-xs font-bold text-ink-900">
              {initials || '?'}
            </div>
            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-snow">{fullName}</div>
                <div className="truncate text-xs text-gold-400">{ROLE_LABELS[user.role]}</div>
                <div className="truncate text-[11px] text-stone-500">{user.branch_name ?? 'Barcha filiallar'}</div>
              </div>
            )}
            {!compact && (
              <button onClick={logout} className="rounded-lg p-2 text-stone-500 transition hover:bg-white/5 hover:text-snow" title="Chiqish" aria-label="Chiqish">
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
          {compact && (
            <button onClick={logout} className="rounded-lg p-2 text-stone-500 transition hover:bg-white/5 hover:text-snow" title="Chiqish" aria-label="Chiqish">
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )

  return (
    <div className="flex min-h-screen">
      {/* Kompyuter: yig'iladigan yon panel */}
      <aside className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 lg:block ${collapsed ? 'w-[76px]' : 'w-64'}`}>
        {sidebar(collapsed)}
      </aside>

      {/* Telefon/planshet: surilib chiqadigan panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Menyuni yopish" />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-up shadow-2xl">
            {sidebar(false)}
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-5 rounded-lg p-2 text-stone-400 hover:text-snow" aria-label="Yopish">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Tepa panel */}
        <header className="glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line px-4 sm:px-6 lg:px-8">
          <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-fg-2 hover:bg-surface-3 lg:hidden" aria-label="Menyu">
            <Menu className="h-5 w-5" />
          </button>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden rounded-lg p-2 text-muted transition hover:bg-surface-3 hover:text-fg lg:inline-flex"
            aria-label={collapsed ? 'Menyuni ochish' : "Menyuni yig'ish"}
            title={collapsed ? 'Menyuni ochish' : "Menyuni yig'ish"}
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold text-fg">{current?.label ?? 'Lamborghini ERP'}</div>
            <div className="hidden truncate text-xs text-muted sm:block">{user?.branch_name ?? 'Barcha filiallar'}</div>
          </div>

          <button
            onClick={() => setPaletteOpen(true)}
            className="hidden h-9 items-center gap-2 rounded-xl bg-surface-2 px-3 text-sm text-muted ring-1 ring-line transition hover:ring-line-strong md:flex md:w-64"
          >
            <Search className="h-4 w-4" />
            <span className="flex-1 text-left">Qidirish…</span>
            <kbd className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[11px] ring-1 ring-line">{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <button onClick={() => setPaletteOpen(true)} className="rounded-lg p-2 text-fg-2 hover:bg-surface-3 md:hidden" aria-label="Qidirish">
            <Search className="h-5 w-5" />
          </button>
          <button
            onClick={toggle}
            className="rounded-xl p-2 text-fg-2 ring-1 ring-line transition hover:bg-surface-3 hover:text-gold-500"
            aria-label={dark ? "Yorug' rejim" : "Qorong'i rejim"}
            title={dark ? "Yorug' rejim" : "Qorong'i rejim"}
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main key={location.pathname} className="min-w-0 flex-1 animate-fade-up px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commands} />
    </div>
  )
}
