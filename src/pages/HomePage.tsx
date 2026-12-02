import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Star, Clock, Plus, TrendingUp, Server, HardDrive, Database, Network } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import { StatusBadge, fmtDate } from './shared'

function StatCard({ label, value, icon: Icon, accent }: { label: string; value: number | string; icon: React.ComponentType<{ size?: number; className?: string }>; accent: string }) {
  return (
    <div className={clsx('bg-gray-800/60 border border-gray-700/50 rounded-lg p-4 flex items-center gap-4')}>
      <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center bg-gradient-to-br', accent)}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { state, serviceCatalog, allResources, recentResources, toggleFavorite } = useAzurePortal()
  const navigate = useNavigate()
  const todayLabel = useMemo(
    () => new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    [],
  )

  const stats = [
    { label: 'Virtual Machines',   value: state.virtualMachines.length,   icon: Server,    accent: 'from-sky-600 to-cyan-500'     },
    { label: 'Storage Accounts',   value: state.storageAccounts.length,   icon: HardDrive, accent: 'from-emerald-600 to-teal-500' },
    { label: 'Databases',          value: state.sqlDatabases.length + state.cosmosAccounts.length + state.openSourceDatabases.length,
      icon: Database, accent: 'from-orange-600 to-amber-500' },
    { label: 'Virtual Networks',   value: state.virtualNetworks.length,   icon: Network,   accent: 'from-indigo-600 to-blue-500'  },
  ]

  const categories = [...new Set(serviceCatalog.map((s) => s.category))]

  const favoriteServiceIds = state.favoriteIds.filter((id) => id.startsWith('service:'))
  const favoriteResources  = state.favoriteIds
    .filter((id) => !id.startsWith('service:'))
    .map((id) => allResources.find((r) => r.id === id))
    .filter(Boolean)

  return (
    <div className="px-6 py-6 max-w-7xl mx-auto space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-semibold text-white mb-1">Welcome, Azure Trainee</h1>
        <p className="text-gray-400 text-sm">Azure Training Subscription · {todayLabel}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Favorites */}
      {(favoriteServiceIds.length > 0 || favoriteResources.length > 0) && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Star size={16} className="text-yellow-400" />
            <h2 className="text-base font-semibold text-white">Favorites</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {favoriteResources.map((r) => r && (
              <div key={r.id}
                className="bg-gray-800/50 border border-gray-700/50 rounded-lg hover:bg-gray-700/50 hover:border-blue-500/40 transition-colors group">
                <button onClick={() => void navigate(r.route)}
                  className="w-full px-4 pt-3 text-left">
                  <p className="text-sm font-medium text-white truncate">{r.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">{r.type}</p>
                </button>
                <div className="flex items-center justify-between px-4 pb-3 pt-2">
                  <StatusBadge status={r.status} />
                  <button onClick={() => toggleFavorite(r.id)}
                    aria-label={`Toggle favorite for ${r.name}`}
                    className="opacity-0 group-hover:opacity-100 text-yellow-400 hover:text-yellow-300 transition-opacity">
                    <Star size={12} fill="currentColor" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent resources */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Clock size={16} className="text-gray-400" />
          <h2 className="text-base font-semibold text-white">Recent resources</h2>
        </div>
        <div className="bg-gray-800/40 border border-gray-700/40 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 text-left">
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase">Name</th>
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase hidden sm:table-cell">Type</th>
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase hidden md:table-cell">Group</th>
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase hidden lg:table-cell">Location</th>
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase">Status</th>
                <th className="px-4 py-3 text-xs text-gray-400 font-semibold uppercase hidden xl:table-cell">Updated</th>
              </tr>
            </thead>
            <tbody>
              {recentResources.map((r) => (
                <tr key={r.id} onClick={() => void navigate(r.route)}
                  className="border-b border-gray-700/40 hover:bg-gray-700/30 cursor-pointer transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-400 font-medium hover:underline">{r.name}</span>
                      <button onClick={(e) => { e.stopPropagation(); toggleFavorite(r.id) }}
                        className={clsx('text-gray-600 hover:text-yellow-400 transition-colors',
                          state.favoriteIds.includes(r.id) && 'text-yellow-400')}>
                        <Star size={12} fill={state.favoriteIds.includes(r.id) ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 hidden sm:table-cell">{r.type}</td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{r.resourceGroup ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-400 hidden lg:table-cell">{r.location}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-gray-400 hidden xl:table-cell">{fmtDate(r.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Service catalog */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={16} className="text-gray-400" />
          <h2 className="text-base font-semibold text-white">Azure services</h2>
        </div>
        {categories.map((cat) => (
          <div key={cat} className="mb-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{cat}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {serviceCatalog.filter((s) => s.category === cat).map((service) => {
                const isFav = state.favoriteIds.includes(`service:${service.id}`)
                return (
                  <div key={service.id}
                    onClick={() => void navigate(service.route)}
                    className="bg-gray-800/40 border border-gray-700/40 rounded-lg p-4 cursor-pointer hover:border-blue-500/40 hover:bg-gray-700/40 transition-colors group">
                    <div className="flex items-start justify-between mb-2">
                      <div className={clsx('w-8 h-8 rounded bg-gradient-to-br flex items-center justify-center shrink-0', service.accent)}>
                        <Plus size={14} className="text-white" />
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); toggleFavorite(`service:${service.id}`) }}
                        className={clsx('opacity-0 group-hover:opacity-100 transition-all',
                          isFav ? 'opacity-100 text-yellow-400' : 'text-gray-500 hover:text-yellow-400')}>
                        <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-white mb-1">{service.title}</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{service.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
