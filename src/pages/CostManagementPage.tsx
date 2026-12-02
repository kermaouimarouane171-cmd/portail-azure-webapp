import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAzurePortal } from '../context/AzurePortalContext'
import { monthlyCostSeries } from '../lib/simulator'
import { Modal, PageHeader, SectionCard, StatusBadge, TabBar, fmtDate } from './shared'

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function CostManagementPage() {
  const { state, createBudget } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', amount: 1000, scope: state.resourceGroups[0]?.name ?? '' })

  const totalBudget = state.budgets.reduce((sum, budget) => sum + budget.amount, 0)
  const totalSpend = state.budgets.reduce((sum, budget) => sum + budget.spent, 0)
  const dueInvoices = state.invoices.filter((invoice) => invoice.status === 'Due')

  function handleCreateBudget() {
    if (!form.name.trim() || !form.scope.trim() || form.amount <= 0) {
      return
    }

    createBudget({
      name: form.name.trim(),
      amount: form.amount,
      scope: form.scope,
    })

    setShowCreate(false)
    setForm({ name: '', amount: 1000, scope: state.resourceGroups[0]?.name ?? '' })
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Cost Management"
        subtitle="Review spend trends, budgets, and billing artifacts for the training tenant."
      />

      <TabBar tabs={['Overview', 'Budgets', 'Invoices']} active={tab} onChange={setTab} />

      <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
        {tab === 'Overview' && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <SectionCard title="Budgeted amount">
                <p className="text-2xl font-semibold text-white">{formatCurrency(totalBudget)}</p>
                <p className="mt-1 text-sm text-gray-400">Across {state.budgets.length} active budgets</p>
              </SectionCard>
              <SectionCard title="Current spend">
                <p className="text-2xl font-semibold text-white">{formatCurrency(totalSpend)}</p>
                <p className="mt-1 text-sm text-gray-400">Tracked against active scopes</p>
              </SectionCard>
              <SectionCard title="Open invoices">
                <p className="text-2xl font-semibold text-white">{dueInvoices.length}</p>
                <p className="mt-1 text-sm text-gray-400">{formatCurrency(dueInvoices.reduce((sum, invoice) => sum + invoice.amount, 0))} awaiting payment</p>
              </SectionCard>
            </div>

            <SectionCard title="Monthly cost trend">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyCostSeries}>
                    <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
                    <XAxis dataKey="month" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }} />
                    <Legend />
                    <Bar dataKey="compute" stackId="spend" fill="#38bdf8" />
                    <Bar dataKey="storage" stackId="spend" fill="#34d399" />
                    <Bar dataKey="database" stackId="spend" fill="#f59e0b" />
                    <Bar dataKey="network" stackId="spend" fill="#f472b6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </SectionCard>
          </>
        )}

        {tab === 'Budgets' && (
          <SectionCard title="Budgets">
            <div className="mb-4 flex justify-end">
              <button className="btn-primary" onClick={() => setShowCreate(true)}>Create budget</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-left">
                    {['Name', 'Scope', 'Budget', 'Spent', 'Threshold', 'Status', 'Updated'].map((heading) => (
                      <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.budgets.map((budget) => (
                    <tr key={budget.id} className="border-b border-gray-700/40">
                      <td className="px-4 py-3 text-blue-400">{budget.name}</td>
                      <td className="px-4 py-3 text-gray-300">{budget.scope}</td>
                      <td className="px-4 py-3 text-gray-300">{formatCurrency(budget.amount)}</td>
                      <td className="px-4 py-3 text-gray-300">{formatCurrency(budget.spent)}</td>
                      <td className="px-4 py-3 text-gray-300">{budget.threshold}%</td>
                      <td className="px-4 py-3"><StatusBadge status={budget.status} /></td>
                      <td className="px-4 py-3 text-gray-400">{fmtDate(budget.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}

        {tab === 'Invoices' && (
          <SectionCard title="Invoices">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700 text-left">
                    {['Invoice', 'Billing period', 'Amount', 'Status', 'Updated'].map((heading) => (
                      <th key={heading} className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {state.invoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b border-gray-700/40">
                      <td className="px-4 py-3 text-blue-400">{invoice.name}</td>
                      <td className="px-4 py-3 text-gray-300">{invoice.billingPeriod}</td>
                      <td className="px-4 py-3 text-gray-300">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(invoice.amount)}</td>
                      <td className="px-4 py-3"><StatusBadge status={invoice.status} /></td>
                      <td className="px-4 py-3 text-gray-400">{fmtDate(invoice.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        )}
      </div>

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)} title="Create budget" size="sm">
          <div className="space-y-4 p-5">
            <div>
              <label>Name</label>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </div>
            <div>
              <label>Amount (USD)</label>
              <input
                type="number"
                min="1"
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: Number(event.target.value) })}
              />
            </div>
            <div>
              <label>Scope</label>
              <select value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })}>
                {state.resourceGroups.map((resourceGroup) => (
                  <option key={resourceGroup.id} value={resourceGroup.name}>{resourceGroup.name}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreateBudget}>Create</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}