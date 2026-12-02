import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Filter } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, StatusBadge, fmtDate } from './shared'
import type { SearchFilters } from '../lib/simulator'

export default function AllResourcesPage() {
  const { allResources, state, searchResources } = useAzurePortal()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({ type: 'All', location: 'All', status: 'All' })

  const results = query.length > 0
    ? searchResources(query, filters)
    : allResources.filter((r) => {
        const matchType     = filters.type     === 'All' || r.type     === filters.type
        const matchLocation = filters.location === 'All' || r.location === filters.location
        const matchStatus   = filters.status   === 'All' || r.status   === filters.status
        return matchType && matchLocation && matchStatus
      })

  const typeOptions     = ['All', ...new Set(allResources.map((r) => r.type))]
  const locationOptions = ['All', ...state.regions]

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="All resources" subtitle={`${results.length} resources`} />

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 px-6 py-3 border-b border-gray-700/40 bg-gray-900/30">
        <div className="flex items-center gap-2 flex-1 min-w-40">
          <Filter size={14} className="text-gray-500 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name…"
            className="flex-1 text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5" />
        </div>
        <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          className="text-sm bg-gray-700/50 border-gray-600">
          {typeOptions.map((o) => <option key={o}>{o}</option>)}
        </select>
        <select value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="text-sm bg-gray-700/50 border-gray-600">
          {locationOptions.map((o) => <option key={o}>{o}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="text-sm bg-gray-700/50 border-gray-600">
          {['All','Running','Stopped','Deallocated','Succeeded','Enabled','Disabled'].map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-500">
            <p>No resources match your filters</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-gray-900 z-10">
              <tr className="border-b border-gray-700 text-left">
                {['Name','Type','Resource group','Location','Status','Updated'].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.id} onClick={() => void navigate(r.route)}
                  className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                  <td className="px-4 py-3 text-blue-400 font-medium">{r.name}</td>
                  <td className="px-4 py-3 text-gray-300">{r.type}</td>
                  <td className="px-4 py-3 text-gray-400">{r.resourceGroup ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{r.location}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{fmtDate(r.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
