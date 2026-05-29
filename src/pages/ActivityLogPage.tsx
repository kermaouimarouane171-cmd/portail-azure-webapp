import { useMemo, useState } from 'react'
import { DiagnosticsSection, PageHeader, SectionCard } from './shared'
import { useAzurePortal } from '../context/AzurePortalContext'
import { fmtDate } from './shared'

export default function ActivityLogPage() {
  const { state } = useAzurePortal()
  const [actionFilter, setActionFilter] = useState('All')
  const [severityFilter, setSeverityFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(state.activityLog[0]?.resourceId ?? null)

  const actions = useMemo(
    () => Array.from(new Set(state.activityLog.map((entry) => entry.action))).sort(),
    [state.activityLog],
  )

  const filteredEntries = state.activityLog.filter((entry) => {
    const matchesAction = actionFilter === 'All' || entry.action === actionFilter
    const matchesSeverity = severityFilter === 'All' || entry.severity === severityFilter
    const matchesSearch =
      entry.resourceName.toLowerCase().includes(search.toLowerCase()) ||
      entry.details.toLowerCase().includes(search.toLowerCase()) ||
      entry.user.toLowerCase().includes(search.toLowerCase())

    return matchesAction && matchesSeverity && matchesSearch
  })

  const selectedEntry = filteredEntries.find((entry) => entry.resourceId === selectedResourceId)

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader
        title="Activity log"
        subtitle="Audit simulator operations and inspect diagnostics for the selected resource."
      />

      <SectionCard title="Filters">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activity details..." />
          <select value={actionFilter} onChange={(event) => setActionFilter(event.target.value)}>
            <option value="All">All actions</option>
            {actions.map((action) => (
              <option key={action} value={action}>{action}</option>
            ))}
          </select>
          <select value={severityFilter} onChange={(event) => setSeverityFilter(event.target.value)}>
            <option value="All">All severities</option>
            {['success', 'info', 'warning', 'error'].map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </select>
        </div>
      </SectionCard>

      <SectionCard title="Operations">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 text-left">
                {['Action', 'Resource', 'Type', 'User', 'Severity', 'Time'].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">
                    No activity matches the current filters.
                  </td>
                </tr>
              )}
              {filteredEntries.map((entry) => (
                <tr
                  key={entry.id}
                  onClick={() => setSelectedResourceId(entry.resourceId ?? null)}
                  className="cursor-pointer border-b border-gray-700/40 hover:bg-gray-800/40"
                >
                  <td className="px-4 py-3 text-blue-400">{entry.action}</td>
                  <td className="px-4 py-3 text-gray-300">{entry.resourceName}</td>
                  <td className="px-4 py-3 text-gray-300">{entry.resourceType}</td>
                  <td className="px-4 py-3 text-gray-300">{entry.user}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-gray-700/50 px-2 py-0.5 text-xs text-gray-200">{entry.severity}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{fmtDate(entry.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {selectedEntry && (
        <SectionCard title="Selected event">
          <div className="space-y-2 text-sm">
            <p className="text-white">{selectedEntry.resourceName}</p>
            <p className="text-gray-400">{selectedEntry.details}</p>
            <p className="text-gray-500">Triggered by {selectedEntry.user} at {fmtDate(selectedEntry.createdAt)}</p>
          </div>
        </SectionCard>
      )}

      {selectedResourceId && (
        <SectionCard title="Diagnostics settings">
          <DiagnosticsSection resourceId={selectedResourceId} />
        </SectionCard>
      )}
    </div>
  )
}