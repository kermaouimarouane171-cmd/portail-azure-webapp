import { useState, useEffect, useRef } from 'react'
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import {
  Bell, Search, ChevronRight, Star, X, CheckCircle2, AlertTriangle,
  Info, XCircle, Home, Layers, Server, HardDrive, Network, Globe,
  AppWindow, Database, Cpu, KeyRound, Activity, DollarSign,
  ClipboardList, ShoppingBag, Menu, GraduationCap, Trophy, ChevronDown,
  ChevronUp, User, LogOut, Settings, BookOpen,
} from 'lucide-react'
import { useAzurePortal } from './context/AzurePortalContext'
import { useAuth } from './context/AuthContext'
import { LabRunner } from './components/lab/LabRunner'
import type { NotificationTone, SearchFilters } from './lib/simulator'

import HomePage from './pages/HomePage'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import LabReportPage from './pages/LabReportPage'
import AllResourcesPage from './pages/AllResourcesPage'
import ResourceGroupsPage from './pages/ResourceGroupsPage'
import ResourceGroupDetailPage from './pages/ResourceGroupDetailPage'
import VirtualMachinesPage from './pages/VirtualMachinesPage'
import VirtualMachineDetailPage from './pages/VirtualMachineDetailPage'
import StorageAccountsPage from './pages/StorageAccountsPage'
import StorageAccountDetailPage from './pages/StorageAccountDetailPage'
import VirtualNetworksPage from './pages/VirtualNetworksPage'
import VirtualNetworkDetailPage from './pages/VirtualNetworkDetailPage'
import AppServicesPage from './pages/AppServicesPage'
import AppServiceDetailPage from './pages/AppServiceDetailPage'
import PublicIpsPage from './pages/PublicIpsPage'
import PublicIpDetailPage from './pages/PublicIpDetailPage'
import DnsZoneDetailPage from './pages/DnsZoneDetailPage'
import SqlDatabasesPage from './pages/SqlDatabasesPage'
import SqlDatabaseDetailPage from './pages/SqlDatabaseDetailPage'
import CosmosDbPage from './pages/CosmosDbPage'
import CosmosDbDetailPage from './pages/CosmosDbDetailPage'
import OpenSourceDbPage from './pages/OpenSourceDbPage'
import OpenSourceDbDetailPage from './pages/OpenSourceDbDetailPage'
import EntraIdPage from './pages/EntraIdPage'
import EntraUserDetailPage from './pages/EntraUserDetailPage'
import KeyVaultsPage from './pages/KeyVaultsPage'
import KeyVaultDetailPage from './pages/KeyVaultDetailPage'
import MonitorPage from './pages/MonitorPage'
import CostManagementPage from './pages/CostManagementPage'
import ActivityLogPage from './pages/ActivityLogPage'
import MarketplacePage from './pages/MarketplacePage'
import { DeploymentsListPage } from './pages/DeploymentsListPage'
import { DeploymentReportPage } from './pages/DeploymentReportPage'
import LabsHomePage from './pages/LabsHomePage'

// ── helpers ──────────────────────────────────────────────────────────────────
const SEVERITY_ICONS: Record<NotificationTone, React.ReactNode> = {
  success: <CheckCircle2 size={16} className="text-green-400 shrink-0" />,
  error:   <XCircle      size={16} className="text-red-400   shrink-0" />,
  warning: <AlertTriangle size={16} className="text-yellow-400 shrink-0" />,
  info:    <Info          size={16} className="text-sky-400   shrink-0" />,
}
const SEVERITY_BORDER: Record<NotificationTone, string> = {
  success: 'border-l-green-500',
  error:   'border-l-red-500',
  warning: 'border-l-yellow-500',
  info:    'border-l-sky-500',
}
function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const NAV_LINKS = [
  { to: '/',                       icon: Home,         label: 'Home'               },
  { to: '/labs',                   icon: BookOpen,      label: 'Labs guidés'        },
  { to: '/dashboard',              icon: GraduationCap, label: 'Mon tableau de bord'},
  { to: '/all-resources',          icon: Layers,        label: 'All resources'      },
  { to: '/resource-groups',        icon: Layers,        label: 'Resource groups'    },
  { to: '/virtual-machines',       icon: Server,        label: 'Virtual machines'   },
  { to: '/storage-accounts',       icon: HardDrive,     label: 'Storage accounts'   },
  { to: '/virtual-networks',       icon: Network,       label: 'Virtual networks'   },
  { to: '/app-services',           icon: AppWindow,     label: 'App Services'       },
  { to: '/public-ips',             icon: Globe,         label: 'Public IPs & DNS'   },
  { to: '/sql-databases',          icon: Database,      label: 'SQL databases'      },
  { to: '/cosmos-db',              icon: Database,      label: 'Cosmos DB'          },
  { to: '/open-source-databases',  icon: Cpu,           label: 'PostgreSQL / MySQL' },
  { to: '/entra-id',               icon: User,          label: 'Entra ID'           },
  { to: '/key-vaults',             icon: KeyRound,      label: 'Key Vaults'         },
  { to: '/monitor',                icon: Activity,      label: 'Monitor'            },
  { to: '/cost-management',        icon: DollarSign,    label: 'Cost Management'    },
  { to: '/activity-log',           icon: ClipboardList, label: 'Activity log'       },
  { to: '/marketplace',            icon: ShoppingBag,   label: 'Marketplace'        },
]

// ── Toast Container ───────────────────────────────────────────────────────────
function ToastContainer() {
  const { state, dismissToast } = useAzurePortal()
  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col gap-2 w-80 pointer-events-none">
      {state.toasts.map((t) => (
        <div key={t.id}
          className={clsx('flex items-start gap-3 bg-gray-800 border border-l-4 rounded shadow-xl px-4 py-3 pointer-events-auto',
            SEVERITY_BORDER[t.severity])}
        >
          {SEVERITY_ICONS[t.severity]}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white text-sm">{t.title}</p>
            <p className="text-gray-400 text-xs mt-0.5 leading-snug">{t.message}</p>
          </div>
          <button onClick={() => dismissToast(t.id)} className="text-gray-500 hover:text-white mt-0.5">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}

// ── Notifications Panel ───────────────────────────────────────────────────────
function NotificationsPanel({ onClose }: { onClose: () => void }) {
  const { state, markNotificationRead, removeNotification } = useAzurePortal()
  return (
    <div className="absolute right-0 top-full mt-1 w-96 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
        <span className="font-semibold text-white">Notifications</span>
        <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={16} /></button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {state.notifications.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No notifications</p>
        ) : state.notifications.map((n) => (
          <div key={n.id}
            className={clsx('flex items-start gap-3 px-4 py-3 border-b border-gray-700/50 cursor-pointer hover:bg-gray-700/40',
              !n.read && 'bg-gray-700/20')}
            onClick={() => markNotificationRead(n.id)}
          >
            {SEVERITY_ICONS[n.severity]}
            <div className="flex-1 min-w-0">
              <p className={clsx('text-sm', n.read ? 'text-gray-300' : 'text-white font-medium')}>{n.title}</p>
              <p className="text-gray-400 text-xs mt-0.5">{n.message}</p>
              <p className="text-gray-500 text-xs mt-1">{relativeTime(n.createdAt)}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); removeNotification(n.id) }}
              className="text-gray-600 hover:text-gray-300 shrink-0 mt-0.5">
              <X size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Search Modal ──────────────────────────────────────────────────────────────
function SearchModal({ onClose }: { onClose: () => void }) {
  const { searchResources, state } = useAzurePortal()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({ type: 'All', location: 'All', status: 'All' })
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { inputRef.current?.focus() }, [])
  const results = query.length >= 1 ? searchResources(query, filters) : []

  function go(route: string) { void navigate(route); onClose() }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-800 border border-gray-600 rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-700">
          <Search size={18} className="text-gray-400" />
          <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources, services, documentation..."
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 text-sm p-0" />
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="flex gap-2 px-4 py-2 border-b border-gray-700">
          {(['type','location','status'] as const).map((f) => (
            <select key={f} value={filters[f]}
              onChange={(e) => setFilters({ ...filters, [f]: e.target.value })}
              className="text-xs py-1 px-2 bg-gray-700 border-gray-600">
              {f === 'type' && ['All','Resource Group','Virtual Machine','Storage Account','Virtual Network',
                'App Service','SQL Database','Cosmos DB Account','Key Vault','User'].map(o => <option key={o}>{o}</option>)}
              {f === 'location' && ['All', ...state.regions].map(o => <option key={o}>{o}</option>)}
              {f === 'status' && ['All','Running','Stopped','Deallocated','Succeeded'].map(o => <option key={o}>{o}</option>)}
            </select>
          ))}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {results.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">
              {query.length > 0 ? `No results for "${query}"` : 'Start typing to search resources'}
            </p>
          ) : results.map((r) => (
            <button key={r.id} onClick={() => go(r.route)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-700 text-left transition-colors">
              <div className="w-8 h-8 rounded bg-gray-700/70 flex items-center justify-center shrink-0">
                <Layers size={14} className="text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{r.name}</p>
                <p className="text-gray-400 text-xs">
                  {r.type}{r.resourceGroup ? ` · ${r.resourceGroup}` : ''} · {r.location}
                </p>
              </div>
              {r.status && (
                <span className={clsx('text-xs px-1.5 py-0.5 rounded', {
                  'bg-green-900/50 text-green-400': ['Running','Succeeded'].includes(r.status),
                  'bg-yellow-900/50 text-yellow-400': r.status === 'Stopped',
                  'bg-gray-700 text-gray-400': r.status === 'Deallocated',
                })}>{r.status}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Tutorial Panel ────────────────────────────────────────────────────────────
function TutorialPanel() {
  const { state, setTutorialEnabled, setActiveTutorialTask } = useAzurePortal()
  const [expanded, setExpanded] = useState(false)
  const { tutorial } = state
  if (!tutorial.enabled) return null
  const active = tutorial.tasks.find((t) => t.id === tutorial.activeTaskId)
  const done   = tutorial.tasks.filter((t) => t.completed).length

  return (
    <div className={clsx(
      'fixed bottom-4 left-60 z-40 bg-gray-800 border border-blue-600/40 rounded-lg shadow-2xl overflow-hidden transition-[width]',
      expanded ? 'w-80' : 'w-48',
    )}>
      <div className="flex items-center justify-between px-3 py-2 bg-gradient-to-r from-blue-800/50 to-indigo-800/30 cursor-pointer"
        onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center gap-2">
          <GraduationCap size={16} className="text-blue-300" />
          <span className="text-sm font-semibold text-white">Learning Path</span>
          <span className="text-xs bg-blue-600/40 text-blue-200 px-1.5 py-0.5 rounded">{done}/{tutorial.tasks.length}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-yellow-400">
            <Trophy size={13} /><span className="text-xs font-bold">{tutorial.points}</span>
          </div>
          {expanded ? <ChevronDown size={14} className="text-gray-400" /> : <ChevronUp size={14} className="text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <>
          <div className="h-1 bg-gray-700">
            <div className="h-full bg-blue-500 transition-all"
              style={{ width: `${(done / tutorial.tasks.length) * 100}%` }} />
          </div>

          {active && (
            <div className="px-3 py-2 border-b border-gray-700">
              <div className="flex items-center justify-between mb-1">
                <span className={clsx('text-xs rounded px-1.5 py-0.5', {
                  'bg-green-900/50 text-green-400':  active.level === 'Beginner',
                  'bg-yellow-900/50 text-yellow-400': active.level === 'Intermediate',
                  'bg-red-900/50 text-red-400':       active.level === 'Advanced',
                })}>{active.level}</span>
                <span className="text-xs text-yellow-400">+{active.points} pts</span>
              </div>
              <p className="text-sm font-medium text-white mb-1">{active.title}</p>
              <p className="text-xs text-gray-400 mb-2">{active.description}</p>
              <ul className="space-y-1">
                {active.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="shrink-0 w-4 h-4 rounded-full bg-gray-700 flex items-center justify-center text-[10px] text-gray-400">{i+1}</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="max-h-40 overflow-y-auto">
            {tutorial.tasks.map((task) => (
              <button key={task.id} onClick={() => setActiveTutorialTask(task.id)}
                className={clsx('w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-700 transition-colors',
                  task.id === tutorial.activeTaskId && 'bg-gray-700/60')}>
                <CheckCircle2 size={14} className={task.completed ? 'text-green-400' : 'text-gray-600'} />
                <span className={clsx('text-xs flex-1 truncate', task.completed ? 'line-through text-gray-500' : 'text-gray-300')}>
                  {task.title}
                </span>
                <span className="text-xs text-yellow-600">{task.points}p</span>
              </button>
            ))}
          </div>

          <div className="flex justify-end px-3 py-2 border-t border-gray-700">
            <button onClick={() => setTutorialEnabled(false)} className="text-xs text-gray-500 hover:text-gray-300">
              Hide learning path
            </button>
          </div>
        </>
      )}
    </div>
  )
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { state, toggleFavorite, allResources } = useAzurePortal()
  const navigate = useNavigate()

  const favServices = state.favoriteIds
    .filter((id) => id.startsWith('service:'))
    .map((id) => NAV_LINKS.find((l) => l.to === `/${id.replace('service:', '')}`))
    .filter(Boolean) as typeof NAV_LINKS

  const favResources = state.favoriteIds
    .filter((id) => !id.startsWith('service:'))
    .map((id) => allResources.find((r) => r.id === id))
    .filter(Boolean)

  if (collapsed) {
    return (
      <nav className="w-12 bg-gray-900 border-r border-gray-700/50 flex flex-col items-center py-2 gap-0.5 shrink-0 overflow-y-auto">
        {NAV_LINKS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            title={label}
            data-tour={`nav-${to === '/' ? 'home' : to.slice(1)}`}
            className={({ isActive }) => clsx('p-2 rounded hover:bg-gray-700 transition-colors',
              isActive ? 'bg-gray-700 text-blue-400' : 'text-gray-400')}>
            <Icon size={18} />
          </NavLink>
        ))}
      </nav>
    )
  }

  return (
    <nav className="w-56 bg-gray-900 border-r border-gray-700/50 flex flex-col shrink-0 overflow-y-auto">
      {(favServices.length > 0 || favResources.length > 0) && (
        <div className="px-2 pt-3 pb-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-1 flex items-center gap-1">
            <Star size={11} /> Favorites
          </p>
          {favServices.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={to === '/'}
              className={({ isActive }) => clsx('flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-gray-700 transition-colors',
                isActive ? 'bg-gray-700 text-blue-400' : 'text-gray-300')}>
              <Icon size={15} /><span className="truncate">{label}</span>
            </NavLink>
          ))}
          {favResources.map((r) => r && (
            <div key={r.id}
              className="w-full flex items-center gap-1 rounded text-sm text-gray-300 hover:bg-gray-700 transition-colors">
              <button onClick={() => void navigate(r.route)}
                className="flex-1 flex items-center gap-2 px-2 py-1.5 text-left">
                <Server size={13} className="text-blue-400 shrink-0" />
                <span className="truncate flex-1">{r.name}</span>
              </button>
              <button className="px-2 text-gray-600 hover:text-yellow-400 shrink-0"
                aria-label={`Remove ${r.name} from favorites`}
                onClick={() => toggleFavorite(r.id)}>
                <X size={11} />
              </button>
            </div>
          ))}
          <div className="border-t border-gray-700/50 mt-2 mb-1" />
        </div>
      )}

      <div className="px-2 pb-4 flex-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 mb-1">All services</p>
        {NAV_LINKS.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}
            data-tour={`nav-${to === '/' ? 'home' : to.slice(1)}`}
            className={({ isActive }) => clsx('flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-gray-700 transition-colors',
              isActive ? 'bg-gray-700 text-blue-400' : 'text-gray-400')}>
            <Icon size={15} /><span className="truncate">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

// ── Top Bar ───────────────────────────────────────────────────────────────────
function TopBar({ onMenuToggle, onSearchOpen }: { onMenuToggle: () => void; onSearchOpen: () => void }) {
  const { unreadNotifications } = useAzurePortal()
  const { user, logOut } = useAuth()
  const [showNotif, setShowNotif]     = useState(false)
  const [showUser, setShowUser]       = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false)
      if (userRef.current  && !userRef.current.contains(e.target as Node))  setShowUser(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <header className="h-12 bg-[#0078d4] flex items-center px-3 gap-3 shrink-0 z-30 shadow-md">
      <button onClick={onMenuToggle} className="text-white/80 hover:text-white p-1 rounded hover:bg-white/10">
        <Menu size={20} />
      </button>

      <NavLink to="/" className="flex items-center gap-2 mr-1">
        <div className="w-7 h-7 rounded flex items-center justify-center bg-white/10">
          <svg viewBox="0 0 96 96" width="22" height="22" fill="none">
            <path d="M33 8 14 72l38 .004 10-31-8-8L33 8z" fill="#fff" opacity=".9"/>
            <path d="M58 8 39 72h38L58 8z" fill="#fff" opacity=".5"/>
          </svg>
        </div>
        <span className="text-white font-semibold text-sm tracking-wide hidden sm:block">Microsoft Azure</span>
      </NavLink>

      <button onClick={onSearchOpen}
        className="flex-1 max-w-md flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded px-3 py-1.5 transition-colors">
        <Search size={14} className="text-white/60 shrink-0" />
        <span className="text-white/60 text-sm">Search resources, services, docs</span>
        <kbd className="ml-auto text-white/40 text-xs hidden md:block">Ctrl K</kbd>
      </button>

      <div className="flex items-center gap-1 ml-auto">
        <div className="relative" ref={notifRef}>
          <button onClick={() => { setShowNotif(!showNotif); setShowUser(false) }}
            className="relative p-2 rounded hover:bg-white/10 text-white/80 hover:text-white">
            <Bell size={18} />
            {unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </button>
          {showNotif && <NotificationsPanel onClose={() => setShowNotif(false)} />}
        </div>

        <button className="p-2 rounded hover:bg-white/10 text-white/80 hover:text-white">
          <Settings size={18} />
        </button>

        <div className="relative" ref={userRef}>
          <button onClick={() => { setShowUser(!showUser); setShowNotif(false) }}
            className="flex items-center gap-2 ml-1 p-1 pr-2 rounded hover:bg-white/10 transition-colors">
            <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">AT</div>
            <span className="text-white/90 text-sm hidden md:block">Azure Trainee</span>
          </button>
          {showUser && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-50">
              <div className="px-4 py-3 border-b border-gray-700">
                <p className="text-white text-sm font-medium">Azure Trainee</p>
                <p className="text-gray-400 text-xs">{user?.email ?? 'trainee@contoso.lab'}</p>
              </div>
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><User size={14} /> Profile</button>
              <button className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><Settings size={14} /> Settings</button>
              <div className="border-t border-gray-700" />
              <button onClick={() => void logOut()}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><LogOut size={14} /> Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

// ── Breadcrumb ────────────────────────────────────────────────────────────────
function Breadcrumb() {
  const location = useLocation()
  const segments = location.pathname.split('/').filter(Boolean)
  const labels: Record<string, string> = {
    'labs': 'Labs guidés',
    'dashboard': 'Mon tableau de bord',
    'reports': 'Rapport de lab',
    'all-resources': 'All resources',
    'resource-groups': 'Resource groups',
    'virtual-machines': 'Virtual machines',
    'storage-accounts': 'Storage accounts',
    'virtual-networks': 'Virtual networks',
    'app-services': 'App Services',
    'public-ips': 'Public IPs & DNS',
    'sql-databases': 'SQL databases',
    'cosmos-db': 'Cosmos DB',
    'open-source-databases': 'PostgreSQL / MySQL',
    'entra-id': 'Entra ID',
    'key-vaults': 'Key Vaults',
    'monitor': 'Monitor',
    'cost-management': 'Cost Management',
    'activity-log': 'Activity log',
    'marketplace': 'Marketplace',
    'users': 'Users',
  }
  if (segments.length === 0) return null
  return (
    <nav className="flex items-center gap-1 text-xs text-gray-400 px-5 py-2 border-b border-gray-700/40 bg-gray-900/60 shrink-0">
      <NavLink to="/" className="hover:text-blue-400 transition-colors">Home</NavLink>
      {segments.map((seg, i) => {
        const isLast = i === segments.length - 1
        const label  = labels[seg] ?? seg
        const path   = '/' + segments.slice(0, i + 1).join('/')
        return (
          <span key={i} className="flex items-center gap-1">
            <ChevronRight size={12} />
            {isLast
              ? <span className="text-gray-200">{label}</span>
              : <NavLink to={path} className="hover:text-blue-400 transition-colors">{label}</NavLink>
            }
          </span>
        )
      })}
    </nav>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { user, loading, isConfigured } = useAuth()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true) }
      if (e.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Quand Supabase est configuré, l'accès à la plateforme nécessite un compte.
  // Sans configuration, on laisse le simulateur fonctionner en mode local seul.
  if (isConfigured && loading) {
    return <div className="flex items-center justify-center h-full bg-gray-950 text-gray-400 text-sm">Chargement…</div>
  }
  if (isConfigured && !user) {
    return <AuthPage />
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <TopBar onMenuToggle={() => setSidebarCollapsed(!sidebarCollapsed)} onSearchOpen={() => setSearchOpen(true)} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={sidebarCollapsed} />

        <main className="flex-1 overflow-y-auto bg-gray-950 flex flex-col">
          <Breadcrumb />
          <div className="flex-1">
            <Routes>
              <Route path="/"                              element={<HomePage />} />
              <Route path="/labs"                          element={<LabsHomePage />} />
              <Route path="/dashboard"                     element={<DashboardPage />} />
              <Route path="/reports/:labId"                element={<LabReportPage />} />
              <Route path="/all-resources"                 element={<AllResourcesPage />} />
              <Route path="/resource-groups"               element={<ResourceGroupsPage />} />
              <Route path="/resource-groups/:id"           element={<ResourceGroupDetailPage />} />
              <Route path="/virtual-machines"              element={<VirtualMachinesPage />} />
              <Route path="/virtual-machines/:id"          element={<VirtualMachineDetailPage />} />
              <Route path="/storage-accounts"              element={<StorageAccountsPage />} />
              <Route path="/storage-accounts/:id"          element={<StorageAccountDetailPage />} />
              <Route path="/virtual-networks"              element={<VirtualNetworksPage />} />
              <Route path="/virtual-networks/:id"          element={<VirtualNetworkDetailPage />} />
              <Route path="/app-services"                  element={<AppServicesPage />} />
              <Route path="/app-services/:id"              element={<AppServiceDetailPage />} />
              <Route path="/public-ips"                    element={<PublicIpsPage />} />
              <Route path="/public-ips/:id"                element={<PublicIpDetailPage />} />
              <Route path="/dns-zones/:id"                 element={<DnsZoneDetailPage />} />
              <Route path="/sql-databases"                 element={<SqlDatabasesPage />} />
              <Route path="/sql-databases/:id"             element={<SqlDatabaseDetailPage />} />
              <Route path="/cosmos-db"                     element={<CosmosDbPage />} />
              <Route path="/cosmos-db/:id"                 element={<CosmosDbDetailPage />} />
              <Route path="/open-source-databases"         element={<OpenSourceDbPage />} />
              <Route path="/open-source-databases/:id"     element={<OpenSourceDbDetailPage />} />
              <Route path="/entra-id"                      element={<EntraIdPage />} />
              <Route path="/entra-id/users/:id"            element={<EntraUserDetailPage />} />
              <Route path="/key-vaults"                    element={<KeyVaultsPage />} />
              <Route path="/key-vaults/:id"                element={<KeyVaultDetailPage />} />
              <Route path="/monitor"                       element={<MonitorPage />} />
              <Route path="/cost-management"               element={<CostManagementPage />} />
              <Route path="/activity-log"                  element={<ActivityLogPage />} />
              <Route path="/marketplace"                   element={<MarketplacePage />} />
              <Route path="/deployments"                   element={<DeploymentsListPage />} />
              <Route path="/deployment/:id"                element={<DeploymentReportPage />} />
              <Route path="*" element={
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <p className="text-4xl font-light mb-2">404</p>
                  <p>Page not found</p>
                </div>
              } />
            </Routes>
          </div>
        </main>
      </div>

      <ToastContainer />
      <TutorialPanel />
      <LabRunner />
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  )
}

