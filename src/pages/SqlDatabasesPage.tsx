import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, CreateWizardModal, ReviewSection, SectionCard, TagsEditor, TagsDisplay, fmtDate } from './shared'
import type { KeyValueTag } from '../lib/simulator'

function CreateSqlModal({ onClose }: { onClose: () => void }) {
  const { state, createSqlDatabase } = useAzurePortal()
  const [form, setForm] = useState({
    name: '', resourceGroup: state.resourceGroups[0]?.name ?? '',
    location: state.regions[0], serverName: '',
    adminLogin: 'sqladmin', password: '',
    computeStorage: 'General Purpose, 100 DTUs',
    backupRedundancy: 'Locally redundant',
  })
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<KeyValueTag[]>([])
  const [allowAzureServices, setAllowAzureServices] = useState(true)
  const [publicNetworkAccess, setPublicNetworkAccess] = useState(true)
  const [zoneRedundant, setZoneRedundant] = useState(false)
  const [err, setErr] = useState('')

  const steps = [
    {
      title: 'Basics',
      description: 'Choose the database name, server, region, and administrator settings.',
    },
    {
      title: 'Networking + security',
      description: 'Set public endpoint access and Azure service connectivity defaults.',
    },
    {
      title: 'Additional settings',
      description: 'Select compute, storage, backup, and resiliency options.',
    },
    {
      title: 'Tags',
      description: 'Add governance tags before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the database configuration before provisioning.',
    },
  ]

  function handleCreate() {
    if (!form.name.trim() || !form.serverName.trim()) {
      setErr('Database name and server name are required')
      return
    }

    createSqlDatabase({ ...form, tags })
    onClose()
  }

  const u = (k: string, v: string) => setForm({ ...form, [k]: v })

  function handleNext() {
    if (step === 0 && (!form.name.trim() || !form.serverName.trim())) {
      setErr('Database name and server name are required')
      return
    }

    setErr('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create SQL database"
      subtitle="Azure SQL Database provides a managed relational database with built-in monitoring and resiliency."
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={onClose}
      onBack={() => setStep((current) => Math.max(current - 1, 0))}
      onNext={handleNext}
      onSubmit={handleCreate}
    >
      {step === 0 && (
        <SectionCard title="Project details">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs text-gray-400">Database name *</label>
              <input value={form.name} onChange={(e) => u('name', e.target.value)} placeholder="my-database" className="w-full text-sm" />
              {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Resource group</label>
              <select value={form.resourceGroup} onChange={(e) => u('resourceGroup', e.target.value)} className="w-full text-sm">
                {state.resourceGroups.map((group) => <option key={group.name}>{group.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Location</label>
              <select value={form.location} onChange={(e) => u('location', e.target.value)} className="w-full text-sm">
                {state.regions.map((region) => <option key={region}>{region}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs text-gray-400">Server name *</label>
              <input value={form.serverName} onChange={(e) => u('serverName', e.target.value)} placeholder="my-sql-server" className="w-full text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Admin login</label>
              <input value={form.adminLogin} onChange={(e) => u('adminLogin', e.target.value)} className="w-full text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Password</label>
              <input type="password" value={form.password} onChange={(e) => u('password', e.target.value)} placeholder="••••••••" className="w-full text-sm" />
            </div>
          </div>
        </SectionCard>
      )}

      {step === 1 && (
        <SectionCard title="Connectivity">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={publicNetworkAccess} onChange={(e) => setPublicNetworkAccess(e.target.checked)} />
              Allow public network access to the SQL server endpoint
            </label>
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={allowAzureServices} onChange={(e) => setAllowAzureServices(e.target.checked)} />
              Allow Azure services and resources to access this server
            </label>
          </div>
        </SectionCard>
      )}

      {step === 2 && (
        <SectionCard title="Performance and backup">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-gray-400">Compute + storage</label>
              <select value={form.computeStorage} onChange={(e) => u('computeStorage', e.target.value)} className="w-full text-sm">
                {['General Purpose, 100 DTUs','General Purpose, 200 DTUs','Business Critical, 100 DTUs'].map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Backup redundancy</label>
              <select value={form.backupRedundancy} onChange={(e) => u('backupRedundancy', e.target.value)} className="w-full text-sm">
                {['Locally redundant','Zone redundant','Geo-redundant'].map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <label className="md:col-span-2 flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={zoneRedundant} onChange={(e) => setZoneRedundant(e.target.checked)} />
              Enable zone redundancy where supported
            </label>
          </div>
        </SectionCard>
      )}

      {step === 3 && (
        <SectionCard title="Tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Add governance metadata such as environment, application, or owner.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Database name', value: form.name || '—' },
              { label: 'Resource group', value: form.resourceGroup || '—' },
              { label: 'Region', value: form.location },
              { label: 'Server name', value: form.serverName || '—' },
              { label: 'Admin login', value: form.adminLogin },
            ]}
          />
          <ReviewSection
            title="Security and performance"
            items={[
              { label: 'Public network access', value: publicNetworkAccess ? 'Enabled' : 'Disabled' },
              { label: 'Allow Azure services', value: allowAzureServices ? 'Enabled' : 'Disabled' },
              { label: 'Compute + storage', value: form.computeStorage },
              { label: 'Backup redundancy', value: form.backupRedundancy },
              { label: 'Zone redundancy', value: zoneRedundant ? 'Enabled' : 'Disabled' },
            ]}
          />
          <SectionCard title="Tags">
            <TagsDisplay tags={tags.filter((tag) => tag.key.trim() && tag.value.trim())} />
          </SectionCard>
        </div>
      )}
    </CreateWizardModal>
  )
}

export default function SqlDatabasesPage() {
  const { state } = useAzurePortal()
  const navigate  = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const dbs = state.sqlDatabases.filter((d) => d.name.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="SQL databases" subtitle={`${state.sqlDatabases.length} databases`}
        onAdd={() => setShowCreate(true)} addLabel="Create" />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter databases…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="border-b border-gray-700 text-left">
              {['Name','Server','Resource group','Location','Compute','Backup','Updated'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dbs.map((d) => (
              <tr key={d.id} onClick={() => void navigate(`/sql-databases/${d.id}`)}
                className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                <td className="px-4 py-3 text-blue-400 font-medium">{d.name}</td>
                <td className="px-4 py-3 text-gray-400">{d.serverName}</td>
                <td className="px-4 py-3 text-gray-400">{d.resourceGroup}</td>
                <td className="px-4 py-3 text-gray-400">{d.location}</td>
                <td className="px-4 py-3 text-gray-400">{d.computeStorage}</td>
                <td className="px-4 py-3 text-gray-400">{d.backupRedundancy}</td>
                <td className="px-4 py-3 text-gray-500">{fmtDate(d.updatedAt)}</td>
              </tr>
            ))}
            {dbs.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No SQL databases found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {showCreate && <CreateSqlModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
