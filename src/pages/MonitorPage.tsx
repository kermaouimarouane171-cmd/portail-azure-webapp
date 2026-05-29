import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAzurePortal } from '../context/AzurePortalContext'
import { monitorSeries } from '../lib/simulator'
import { Modal, PageHeader, SectionCard, StatusBadge, fmtDate } from './shared'

export default function MonitorPage() {
  const { state, createAlert, allResources } = useAzurePortal()
  const [showCreate, setShowCreate] = useState(false)
  const [resourceFilter, setResourceFilter] = useState('All')
  const [form, setForm] = useState({
    name: '',
    resourceName: allResources[0]?.name ?? '',
    condition: 'CPU > 80%',
    actionGroup: 'On-call Engineers',
    severity: 'Sev2' as 'Sev1' | 'Sev2' | 'Sev3',
  })

  const resourceNames = useMemo(
    () => Array.from(new Set(allResources.map((resource) => resource.name))).sort(),
    [allResources],
  )

  const filteredAlerts = state.alerts.filter((alert) => {
    if (resourceFilter === 'All') {
      return true
    }

    return alert.resourceName === resourceFilter
  })

  function handleCreateAlert() {
    if (!form.name.trim() || !form.resourceName.trim() || !form.condition.trim() || !form.actionGroup.trim()) {
      return
    }

    createAlert({
      name: form.name.trim(),
      resourceName: form.resourceName,
      condition: form.condition.trim(),
      actionGroup: form.actionGroup.trim(),
      severity: form.severity,
    })

    setShowCreate(false)
    setForm({
      name: '',
      resourceName: resourceNames[0] ?? '',
      condition: 'CPU > 80%',
      actionGroup: 'On-call Engineers',
      severity: 'Sev2',
    })
  }

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader
        title="Monitor"
        subtitle="Track performance signals and manage alert rules across the simulator."
      />

      <SectionCard title="Platform metrics">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monitorSeries}>
              <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
              <XAxis dataKey="time" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Legend />
              <Line type="monotone" dataKey="cpu" stroke="#38bdf8" strokeWidth={2} name="CPU %" />
              <Line type="monotone" dataKey="memory" stroke="#34d399" strokeWidth={2} name="Memory %" />
              <Line type="monotone" dataKey="network" stroke="#f59e0b" strokeWidth={2} name="Network %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </SectionCard>

      <SectionCard title="Alert rules">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <select
            value={resourceFilter}
            onChange={(event) => setResourceFilter(event.target.value)}
            className="w-full md:w-72"
          >
            <option value="All">All monitored resources</option>
            {resourceNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <button className="btn-primary whitespace-nowrap" onClick={() => setShowCreate(true)}>
            Create alert rule
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 text-left">
                {['Name', 'Resource', 'Condition', 'Action group', 'Severity', 'Status', 'Updated'].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-500">
                    No alert rules match the current filter.
                  </td>
                </tr>
              )}
              {filteredAlerts.map((alert) => (
                <tr key={alert.id} className="border-b border-gray-700/40">
                  <td className="px-4 py-3 text-blue-400">{alert.name}</td>
                  <td className="px-4 py-3 text-gray-300">{alert.resourceName}</td>
                  <td className="px-4 py-3 text-gray-300">{alert.condition}</td>
                  <td className="px-4 py-3 text-gray-300">{alert.actionGroup}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-red-900/30 px-2 py-0.5 text-xs text-red-300">
                      {alert.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={alert.status} /></td>
                  <td className="px-4 py-3 text-gray-400">{fmtDate(alert.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)} title="Create alert rule" size="md">
          <div className="space-y-4 p-5">
            <div>
              <label>Alert name</label>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div>
              <label>Resource</label>
              <select
                value={form.resourceName}
                onChange={(event) => setForm({ ...form, resourceName: event.target.value })}
              >
                {resourceNames.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Condition</label>
              <input value={form.condition} onChange={(event) => setForm({ ...form, condition: event.target.value })} />
            </div>
            <div>
              <label>Action group</label>
              <input value={form.actionGroup} onChange={(event) => setForm({ ...form, actionGroup: event.target.value })} />
            </div>
            <div>
              <label>Severity</label>
              <select
                value={form.severity}
                onChange={(event) => setForm({ ...form, severity: event.target.value as 'Sev1' | 'Sev2' | 'Sev3' })}
              >
                {['Sev1', 'Sev2', 'Sev3'].map((severity) => (
                  <option key={severity} value={severity}>{severity}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreateAlert}>Create</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}