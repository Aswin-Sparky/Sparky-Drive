import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import { Outlet, useOutletContext, NavLink, useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Braces,
  CheckCircle,
  ChevronDown,
  ChevronsUpDown,
  Clock,
  FolderOpen,
  Gauge,
  HardDrive,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BrandLogo } from '@/components/drive/BrandLogo'
import { Input } from '@/components/ui/input'
import { apiFetch, formatBytes } from '@/lib/api'
import { useUpload } from '@/context/UploadContext'
import { clearAuthSession, getStoredUser, updateStoredUser, type AuthUser } from '@/lib/auth'
import { getGravatarUrl } from '@/lib/gravatar'
import { cn } from '@/lib/utils'

const workspaceMenu = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'All Files', icon: FolderOpen, href: '/all-files' },
  { label: 'Recent', icon: Clock, href: '/recent' },
  { label: 'Shared', icon: Share2, href: '/shared' },
  { label: 'Recycle Bin', icon: Trash2, href: '/trash' },
]

const systemMenu = [
  { label: 'Quota Tracker', icon: Gauge, href: '/quota' },
  { label: 'Activity Log', icon: History, href: '/activity' },
  { label: 'API Keys', icon: Braces, href: '/api' },
  { label: 'Settings', icon: Settings, href: '/settings' },
]

type StorageSummary = {
  totalBytes: string
  usedBytes: string
  availableBytes: string
}

type ConnectedAccount = {
  id: string
  email: string
  provider: string
  status?: string
}

function SystemInfoDropdown({
  accounts,
  storage,
}: {
  accounts: ConnectedAccount[]
  storage: StorageSummary | null
}) {
  const activeGoogle = accounts.filter((a) => a.provider === 'google_drive' && a.status === 'connected')

  return (
    <div className="absolute right-0 top-11 z-50 w-[min(calc(100vw-2rem),21rem)] overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl shadow-black/50">
      <div className="border-b border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-4 py-3">
        <p className="text-[13px] font-semibold text-[var(--text-primary)]">Workspace Status</p>
        <p className="text-xs text-[var(--text-secondary)]">Connected storage and gateway info</p>
      </div>
      <div className="max-h-96 space-y-4 overflow-y-auto p-4">
        <div>
          <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Connections
          </h4>
          <div className="mt-2 space-y-2">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] px-3 py-2 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">Google Drive</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[11px] font-medium',
                  activeGoogle.length > 0
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400',
                )}
              >
                {activeGoogle.length} Connected
              </span>
            </div>
            {activeGoogle.map((acc) => (
              <p key={acc.id} className="truncate px-2 text-[11px] text-[var(--text-muted)]">
                • {acc.email}
              </p>
            ))}
          </div>
        </div>

        <div>
          <h4 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            <HardDrive className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
            Gateway Storage
          </h4>
          <div className="mt-2 space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-3 text-xs text-[var(--text-secondary)]">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Combined Used</span>
              <span className="font-medium tabular-nums text-[var(--text-primary)]">{formatBytes(storage?.usedBytes)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Total Capacity</span>
              <span className="font-medium tabular-nums text-[var(--text-primary)]">{formatBytes(storage?.totalBytes)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Drive Folder</span>
              <code className="text-[11px] text-[var(--text-primary)]">9drive</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Sidebar({
  onNavigate,
  user,
  storage,
  accounts,
  onLogout,
}: {
  onNavigate?: () => void
  user: AuthUser | null
  storage: StorageSummary | null
  accounts: ConnectedAccount[]
  onLogout: () => void
}) {
  const used = Number(storage?.usedBytes ?? 0)
  const total = Number(storage?.totalBytes ?? 0)
  const progress = total > 0 ? Math.min(100, (used / total) * 100) : 0
  const [profileImageUrl, setProfileImageUrl] = useState('')
  const [avatarError, setAvatarError] = useState(false)

  useEffect(() => {
    setAvatarError(false)
    getGravatarUrl(user?.email, 64).then(setProfileImageUrl).catch(() => setProfileImageUrl(''))
  }, [user?.email])

  return (
    <aside className="sd-sidebar flex h-full w-60 flex-col border-r p-3.5">
      {/* Brand */}
      <div className="flex items-center justify-between px-1.5 py-1.5">
        <Link to="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 min-w-0">
          <BrandLogo className="h-7 w-7" />
          <div className="flex items-center gap-1 min-w-0">
            <span className="truncate text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
              Sparky&apos;s Drive
            </span>
            <Zap className="h-3 w-3 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
          </div>
        </Link>
      </div>

      {/* Workspace / Account Selector */}
      <Link
        to="/settings"
        onClick={onNavigate}
        className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--elevated-bg)] px-2.5 py-2 transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--elevated-hover)]"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'h-2 w-2 shrink-0 rounded-full',
              accounts.length > 0 ? 'bg-emerald-500' : 'bg-amber-400',
            )}
          />
          <span className="truncate text-xs font-medium text-[var(--text-primary)]">
            {accounts.length > 0
              ? `${accounts.length} Connected Drive${accounts.length === 1 ? '' : 's'}`
              : 'Connect Storage'}
          </span>
        </div>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      </Link>

      {/* Navigation */}
      <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-0.5">
        <div>
          <p className="px-2.5 text-[11px] font-medium text-[var(--text-muted)]">Platform</p>
          <nav className="mt-1.5 grid gap-0.5" aria-label="Workspace navigation">
            {workspaceMenu.map((item) => (
              <NavLink
                key={item.label}
                to={item.href}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex h-8.5 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors border',
                    isActive
                      ? 'border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--elevated-bg)]/60 hover:text-[var(--text-primary)]',
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          <p className="px-2.5 text-[11px] font-medium text-[var(--text-muted)]">Storage &amp; System</p>
          <nav className="mt-1.5 grid gap-0.5" aria-label="System navigation">
            {systemMenu.map((item) => (
              <NavLink
                key={item.label}
                to={item.href}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex h-8.5 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors border',
                    isActive
                      ? 'border-[var(--border-default)] bg-[var(--elevated-bg)] text-[var(--text-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--elevated-bg)]/60 hover:text-[var(--text-primary)]',
                  )
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Bottom Storage Card + Links + User */}
      <div className="mt-4 space-y-3 pt-3 border-t border-[var(--border-subtle)]">
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium uppercase tracking-wider text-[var(--text-muted)]">Storage</span>
            <span className="tabular-nums font-medium text-[var(--text-primary)]">
              {total > 0 ? `${Math.round(progress)}%` : '0%'}
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium tabular-nums text-[var(--text-primary)]">
            {formatBytes(storage?.usedBytes)} <span className="text-[var(--text-muted)]">of {formatBytes(storage?.totalBytes)}</span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--elevated-bg)]">
            <div
              className="h-full rounded-full bg-[var(--text-primary)] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <Link
            to="/quota"
            onClick={onNavigate}
            className="mt-2.5 inline-block text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
          >
            View quota details →
          </Link>
        </div>

        <div className="space-y-0.5 px-1">
          <NavLink
            to="/privacy-policy"
            onClick={onNavigate}
            className="flex h-7 items-center gap-2 rounded-md px-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Privacy Policy
          </NavLink>
          <NavLink
            to="/terms"
            onClick={onNavigate}
            className="flex h-7 items-center gap-2 rounded-md px-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Terms of Service
          </NavLink>
        </div>

        <div className="flex items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3 px-1">
          {!profileImageUrl || avatarError ? (
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--elevated-bg)] text-xs font-semibold text-[var(--text-primary)]">
              {(user?.name ?? user?.email ?? 'U').trim().charAt(0).toUpperCase()}
            </div>
          ) : (
            <img
              src={profileImageUrl}
              alt="User avatar"
              className="h-7 w-7 rounded-full border border-[var(--border-default)] object-cover"
              onError={() => setAvatarError(true)}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-[var(--text-primary)]">{user?.name ?? 'User'}</p>
            <p className="truncate text-[11px] text-[var(--text-muted)]">{user?.email ?? 'Loading...'}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--elevated-bg)] hover:text-rose-400 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export type DriveLayoutContext = {
  setHeaderActions: (actions: ReactNode) => void
}

export function useDriveLayoutActions() {
  return useOutletContext<DriveLayoutContext>()
}

export function DriveLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchValue, setSearchValue] = useState(searchParams.get('q') ?? '')
  const [user, setUser] = useState<AuthUser | null>(getStoredUser())
  const [storage, setStorage] = useState<StorageSummary | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)
  const [headerActions, setHeaderActions] = useState<ReactNode>(null)
  const { uploadProgress, setUploadProgress, retryFailedUpload } = useUpload()
  const [uploadProgressCollapsed, setUploadProgressCollapsed] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('9drive:theme')
    if (saved === 'light' || saved === 'dark') return saved
    return 'dark'
  })

  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filterKind, setFilterKind] = useState(searchParams.get('kind') ?? '')
  const [filterAccountId, setFilterAccountId] = useState(searchParams.get('accountId') ?? '')
  const [filterMinSize, setFilterMinSize] = useState(() => {
    const min = searchParams.get('minSize')
    return min ? String(Math.round(Number(min) / (1024 * 1024))) : ''
  })
  const [filterMaxSize, setFilterMaxSize] = useState(() => {
    const max = searchParams.get('maxSize')
    return max ? String(Math.round(Number(max) / (1024 * 1024))) : ''
  })
  const [filterStartDate, setFilterStartDate] = useState(() => {
    const raw = searchParams.get('startDate')
    return raw ? raw.split('T')[0] : ''
  })
  const [filterEndDate, setFilterEndDate] = useState(() => {
    const raw = searchParams.get('endDate')
    return raw ? raw.split('T')[0] : ''
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
    localStorage.setItem('9drive:theme', theme)
  }, [theme])

  // Clear child page header actions when changing routes so stale buttons don't linger
  useEffect(() => {
    setHeaderActions(null)
  }, [location.pathname])

  function toggleTheme() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }

  async function loadSidebarStats() {
    await apiFetch<StorageSummary>('/storage/summary').then(setStorage)
  }

  async function loadConnectedAccounts() {
    try {
      const data = await apiFetch<{ accounts: ConnectedAccount[] }>('/connected-accounts')
      setAccounts(data.accounts)
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    setSearchValue(searchParams.get('q') ?? '')
    setFilterKind(searchParams.get('kind') ?? '')
    setFilterAccountId(searchParams.get('accountId') ?? '')
    setFilterMinSize(() => {
      const min = searchParams.get('minSize')
      return min ? String(Math.round(Number(min) / (1024 * 1024))) : ''
    })
    setFilterMaxSize(() => {
      const max = searchParams.get('maxSize')
      return max ? String(Math.round(Number(max) / (1024 * 1024))) : ''
    })
    const rawStart = searchParams.get('startDate')
    setFilterStartDate(rawStart ? rawStart.split('T')[0] : '')
    const rawEnd = searchParams.get('endDate')
    setFilterEndDate(rawEnd ? rawEnd.split('T')[0] : '')
  }, [searchParams])

  async function logout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined)
    clearAuthSession()
    navigate('/login')
  }

  function applyFilters() {
    const nextParams = new URLSearchParams()
    const activeFolderId = searchParams.get('folderId')
    if (activeFolderId && location.pathname === '/all-files') {
      nextParams.set('folderId', activeFolderId)
    }
    const q = searchValue.trim()
    if (q) nextParams.set('q', q)
    if (filterKind) nextParams.set('kind', filterKind)
    if (filterAccountId) nextParams.set('accountId', filterAccountId)
    if (filterMinSize) {
      const bytes = Number(filterMinSize) * 1024 * 1024
      if (!isNaN(bytes)) nextParams.set('minSize', String(bytes))
    }
    if (filterMaxSize) {
      const bytes = Number(filterMaxSize) * 1024 * 1024
      if (!isNaN(bytes)) nextParams.set('maxSize', String(bytes))
    }
    if (filterStartDate) nextParams.set('startDate', new Date(filterStartDate).toISOString())
    if (filterEndDate) nextParams.set('endDate', new Date(filterEndDate).toISOString())
    setFiltersOpen(false)
    navigate({ pathname: '/all-files', search: nextParams.toString() })
  }

  function clearFilters() {
    setFilterKind('')
    setFilterAccountId('')
    setFilterMinSize('')
    setFilterMaxSize('')
    setFilterStartDate('')
    setFilterEndDate('')
    setFiltersOpen(false)

    const nextParams = new URLSearchParams()
    const activeFolderId = searchParams.get('folderId')
    if (activeFolderId && location.pathname === '/all-files') {
      nextParams.set('folderId', activeFolderId)
    }
    const q = searchValue.trim()
    if (q) nextParams.set('q', q)
    navigate({ pathname: '/all-files', search: nextParams.toString() })
  }

  function searchFiles(event: FormEvent) {
    event.preventDefault()
    applyFilters()
  }

  useEffect(() => {
    apiFetch<{ user: AuthUser }>('/auth/me')
      .then((data) => {
        setUser(data.user)
        updateStoredUser(data.user)
      })
      .catch(() => undefined)
    loadSidebarStats().catch(() => undefined)
    loadConnectedAccounts().catch(() => undefined)
    const onStorageChange = () => {
      loadSidebarStats().catch(() => undefined)
      loadConnectedAccounts().catch(() => undefined)
    }
    window.addEventListener('9drive:storage-changed', onStorageChange)
    return () => window.removeEventListener('9drive:storage-changed', onStorageChange)
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setInfoOpen(false)
        setFiltersOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main className="sd-shell min-h-screen w-full overflow-x-hidden">
      <div className="flex min-h-screen w-full flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:h-screen lg:shrink-0">
          <Sidebar user={user} storage={storage} accounts={accounts} onLogout={logout} />
        </div>

        {/* Mobile Drawer Backdrop */}
        <div
          className={cn(
            'fixed inset-0 z-40 bg-black/70 transition-opacity lg:hidden',
            sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          onClick={() => setSidebarOpen(false)}
        />

        {/* Mobile Drawer */}
        <div
          className={cn(
            'fixed inset-y-0 left-0 z-50 transform shadow-2xl transition-transform duration-200 ease-out lg:hidden',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="absolute right-3 top-3 z-10">
            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
          <Sidebar
            user={user}
            storage={storage}
            accounts={accounts}
            onLogout={logout}
            onNavigate={() => setSidebarOpen(false)}
          />
        </div>

        {/* Main Content Canvas */}
        <section className="sd-main min-w-0 flex-1 lg:h-screen lg:overflow-y-auto">
          <div className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:px-8 lg:py-6">
            {/* Top Bar */}
            <header className="mb-6 flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center justify-between gap-3 lg:hidden">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Open sidebar" onClick={() => setSidebarOpen(true)}>
                    <Menu className="h-4 w-4" />
                  </Button>
                  <div className="flex min-w-0 items-center gap-2">
                    <BrandLogo className="h-7 w-7" />
                    <span className="truncate text-sm font-semibold tracking-tight">Sparky&apos;s Drive</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" className="h-8 w-8" aria-label="Toggle theme" onClick={toggleTheme}>
                    {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  </Button>
                  <div className="relative shrink-0">
                    <Button variant="outline" size="icon" className="relative h-8 w-8" aria-label="System info" aria-expanded={infoOpen} onClick={() => setInfoOpen(!infoOpen)}>
                      <Bell className="h-4 w-4" />
                      {!infoOpen ? <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" /> : null}
                    </Button>
                    {infoOpen ? <SystemInfoDropdown accounts={accounts} storage={storage} /> : null}
                  </div>
                </div>
              </div>

              {/* Search */}
              <div className="relative w-full min-w-0 flex-1 lg:max-w-md">
                <form onSubmit={searchFiles} className="relative w-full">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <Input
                    value={searchValue}
                    onChange={(event) => setSearchValue(event.target.value)}
                    placeholder="Search files and folders..."
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className={cn(
                      'absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer',
                      filtersOpen && 'text-[var(--text-primary)]',
                    )}
                    aria-label="Search filters"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </button>
                </form>

                {filtersOpen && (
                  <div className="absolute left-0 right-0 top-11 z-50 rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] p-4 shadow-2xl shadow-black/50">
                    <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">Search Filters</span>
                      <button type="button" onClick={clearFilters} className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                        Clear All
                      </button>
                    </div>

                    <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-[11px] font-medium text-[var(--text-muted)]">File Type</label>
                        <select
                          value={filterKind}
                          onChange={(e) => setFilterKind(e.target.value)}
                          className="sd-input mt-1 block h-9 w-full rounded-lg px-2.5 text-xs"
                        >
                          <option value="">All Types</option>
                          <option value="image">Image</option>
                          <option value="video">Video</option>
                          <option value="pdf">PDF</option>
                          <option value="doc">Document</option>
                          <option value="archive">Archive</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-[var(--text-muted)]">Connected Account</label>
                        <select
                          value={filterAccountId}
                          onChange={(e) => setFilterAccountId(e.target.value)}
                          className="sd-input mt-1 block h-9 w-full rounded-lg px-2.5 text-xs"
                        >
                          <option value="">All Accounts</option>
                          {accounts.map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.email} ({acc.provider})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-[var(--text-muted)]">Size Range (MB)</label>
                        <div className="mt-1 flex items-center gap-2">
                          <Input type="number" placeholder="Min" value={filterMinSize} onChange={(e) => setFilterMinSize(e.target.value)} className="h-9 text-xs" />
                          <span className="text-xs text-[var(--text-muted)]">–</span>
                          <Input type="number" placeholder="Max" value={filterMaxSize} onChange={(e) => setFilterMaxSize(e.target.value)} className="h-9 text-xs" />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-[var(--text-muted)]">Date Range</label>
                        <div className="mt-1 flex items-center gap-2">
                          <Input type="date" value={filterStartDate} onChange={(e) => setFilterStartDate(e.target.value)} className="h-9 text-xs" />
                          <span className="text-xs text-[var(--text-muted)]">–</span>
                          <Input type="date" value={filterEndDate} onChange={(e) => setFilterEndDate(e.target.value)} className="h-9 text-xs" />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
                      <Button variant="outline" size="sm" type="button" onClick={() => setFiltersOpen(false)}>Cancel</Button>
                      <Button size="sm" type="button" onClick={applyFilters}>Apply</Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right controls + injected page actions */}
              <div className="hidden lg:flex items-center gap-2 shrink-0">
                {headerActions}
                <Button variant="outline" size="icon" aria-label="Toggle theme" onClick={toggleTheme}>
                  {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </Button>
                <div className="relative">
                  <Button variant="outline" size="icon" className="relative" aria-label="System info" aria-expanded={infoOpen} onClick={() => setInfoOpen(!infoOpen)}>
                    <Bell className="h-4 w-4" />
                    {!infoOpen ? <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-500" /> : null}
                  </Button>
                  {infoOpen ? <SystemInfoDropdown accounts={accounts} storage={storage} /> : null}
                </div>
              </div>
            </header>

            <Outlet context={{ setHeaderActions } satisfies DriveLayoutContext} />
          </div>
        </section>
      </div>

      {/* Upload Progress Toast */}
      {uploadProgress.open ? (
        <div className="fixed inset-x-3 bottom-3 z-[70] max-h-[70dvh] overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--card-bg)] shadow-2xl shadow-black/60 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[min(400px,calc(100vw-2.5rem))]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
              {uploadProgress.status === 'done' ? (
                <CheckCircle className="h-4 w-4 text-emerald-500" />
              ) : uploadProgress.status === 'partial' || uploadProgress.status === 'error' ? (
                <X className="h-4 w-4 text-rose-500" />
              ) : (
                <Upload className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
              {uploadProgress.status === 'done'
                ? 'Upload complete'
                : uploadProgress.status === 'partial'
                  ? 'Upload completed with errors'
                  : uploadProgress.status === 'error'
                    ? 'Upload failed'
                    : uploadProgress.percent >= 99
                      ? 'Processing on server'
                      : 'Uploading files'}
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setUploadProgressCollapsed(!uploadProgressCollapsed)}>
                <ChevronDown className={cn('h-4 w-4 transition-transform', uploadProgressCollapsed && 'rotate-180')} />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setUploadProgress((current) => ({ ...current, open: false }))}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          {!uploadProgressCollapsed && (
            <div className="p-4">
              <div className="flex items-center justify-between gap-3 text-xs">
                <p className="truncate font-medium text-[var(--text-primary)]">{uploadProgress.fileName}</p>
                <span className="tabular-nums text-[var(--text-secondary)]">{uploadProgress.percent}%</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[var(--elevated-bg)]">
                <div
                  className={cn(
                    'h-full rounded-full transition-all',
                    uploadProgress.status === 'error' || uploadProgress.status === 'partial'
                      ? 'bg-rose-500'
                      : uploadProgress.status === 'done'
                        ? 'bg-emerald-500'
                        : 'bg-[var(--text-primary)]',
                  )}
                  style={{ width: `${uploadProgress.percent}%` }}
                />
              </div>
              {uploadProgress.files.length > 0 ? (
                <div className="mt-3.5 grid max-h-60 gap-2 overflow-y-auto pr-1">
                  {uploadProgress.files.map((file, index) => (
                    <div key={`${file.name}-${file.size}-${index}`} className="grid gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--elevated-bg)] p-2.5">
                      <div className="flex min-w-0 items-center justify-between gap-3 text-xs">
                        <p className="min-w-0 flex-1 truncate font-medium text-[var(--text-primary)]" title={file.name}>{file.name}</p>
                        <span className="shrink-0 tabular-nums text-[var(--text-muted)]">{file.percent}%</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[11px] text-[var(--text-muted)]">
                        <span className="tabular-nums">{formatBytes(file.size)}</span>
                        <div className="flex items-center gap-2">
                          {file.status === 'error' && (
                            <Button size="sm" className="h-6 px-2 text-[11px]" onClick={() => retryFailedUpload(file.name)}>
                              Retry
                            </Button>
                          )}
                          <span
                            className={
                              file.status === 'error'
                                ? 'font-medium text-rose-400'
                                : file.status === 'done'
                                  ? 'font-medium text-emerald-400'
                                  : 'font-medium text-[var(--text-secondary)]'
                            }
                          >
                            {file.status === 'error' ? 'Failed' : file.status === 'done' ? 'Done' : file.percent >= 99 ? 'Processing' : 'Uploading'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </main>
  )
}
