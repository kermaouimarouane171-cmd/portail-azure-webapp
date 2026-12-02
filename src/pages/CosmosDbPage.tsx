import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, CreateWizardModal, ReviewSection, SectionCard, TagsEditor, TagsDisplay, fmtDate } from './shared'
import { cosmosApiOptions, cosmosCapacityOptions } from '../lib/simulator'
import type { KeyValueTag } from '../lib/simulator'

function CreateCosmosModal({ onClose }: { onClose: () => void }) {
  const { state, createCosmosAccount } = useAzurePortal()
  const [form, setForm] = useState({
    name: '',
    resourceGroup: state.resourceGroups[0]?.name ?? '',
    location: state.regions[0],
    api: 'Core SQL' as 'Core SQL' | 'MongoDB' | 'Cassandra',
    capacityMode: 'Provisioned' as 'Provisioned' | 'Serverless',
  })
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<KeyValueTag[]>([])
  const [multiRegionWrites, setMultiRegionWrites] = useState(false)
  const [publicEndpoint, setPublicEndpoint] = useState(true)
  const [continuousBackup, setContinuousBackup] = useState(false)
  const [err, setErr] = useState('')

  const steps = [
    {
      title: 'Basics',
      description: 'Choose the account name, API, capacity mode, and target region.',
    },
    {
      title: 'Global distribution',
      description: 'Configure region strategy and multi-region write behavior.',
    },
    {
      title: 'Networking + backup',
      description: 'Define public access and backup policy defaults.',
    },
    {
      title: 'Tags',
      description: 'Add governance tags before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the account configuration before provisioning.',
    },
  ]

  function handleCreate() {
    if (!form.name.trim()) {
      setErr('Account name is required')
      return
    }

    createCosmosAccount({ ...form, tags })
    onClose()
  }

  const u = <K extends keyof typeof form>(k: K, v: typeof form[K]) => setForm({ ...form, [k]: v })

  function handleNext() {
    if (step === 0 && !form.name.trim()) {
      setErr('Account name is required')
      return
    }

    setErr('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create Cosmos DB account"
      subtitle="Cosmos DB accounts provide globally distributed NoSQL APIs with turnkey scaling and connectivity."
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
              <label className="mb-1 block text-xs text-gray-400">Account name *</label>
              <input value={form.name} onChange={(e) => u('name', e.target.value)} placeholder="my-cosmos-account" className="w-full text-sm" />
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
            <div>
              <label className="mb-1 block text-xs text-gray-400">API</label>
              <select value={form.api} onChange={(e) => u('api', e.target.value as typeof form['api'])} className="w-full text-sm">
                {cosmosApiOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Capacity mode</label>
              <select value={form.capacityMode} onChange={(e) => u('capacityMode', e.target.value as typeof form['capacityMode'])} className="w-full text-sm">
                {cosmosCapacityOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
          </div>
        </SectionCard>
      )}

      {step === 1 && (
        <SectionCard title="Global distribution">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={multiRegionWrites} onChange={(e) => setMultiRegionWrites(e.target.checked)} />
              Enable multi-region writes for low-latency active-active workloads
            </label>
            <div className="rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              Primary write region: {form.location}
            </div>
          </div>
        </SectionCard>
      )}

      {step === 2 && (
        <SectionCard title="Networking and backup">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={publicEndpoint} onChange={(e) => setPublicEndpoint(e.target.checked)} />
              Enable public endpoint access
            </label>
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={continuousBackup} onChange={(e) => setContinuousBackup(e.target.checked)} />
              Enable continuous backup policy
            </label>
          </div>
        </SectionCard>
      )}

      {step === 3 && (
        <SectionCard title="Tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Apply tags for environment, service ownership, or cost allocation.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Account name', value: form.name || '—' },
              { label: 'Resource group', value: form.resourceGroup || '—' },
              { label: 'Location', value: form.location },
              { label: 'API', value: form.api },
              { label: 'Capacity mode', value: form.capacityMode },
            ]}
          />
          <ReviewSection
            title="Distribution and access"
            items={[
              { label: 'Multi-region writes', value: multiRegionWrites ? 'Enabled' : 'Disabled' },
              { label: 'Public endpoint', value: publicEndpoint ? 'Enabled' : 'Disabled' },
              { label: 'Continuous backup', value: continuousBackup ? 'Enabled' : 'Disabled' },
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

export default function CosmosDbPage() {
  const { state } = useAzurePortal()
  const navigate  = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const accounts = state.cosmosAccounts.filter((a) => a.name.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Cosmos DB accounts" subtitle={`${state.cosmosAccounts.length} accounts`}
        onAdd={() => setShowCreate(true)} addLabel="Create" />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter accounts…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="border-b border-gray-700 text-left">
              {['Name','API','Capacity','Resource group','Location','Updated'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} onClick={() => void navigate(`/cosmos-db/${a.id}`)}
                className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                <td className="px-4 py-3 text-blue-400 font-medium">{a.name}</td>
                <td className="px-4 py-3 text-gray-400">{a.api}</td>
                <td className="px-4 py-3 text-gray-400">{a.capacityMode}</td>
                <td className="px-4 py-3 text-gray-400">{a.resourceGroup}</td>
                <td className="px-4 py-3 text-gray-400">{a.location}</td>
                <td className="px-4 py-3 text-gray-500">{fmtDate(a.updatedAt)}</td>
              </tr>
            ))}
            {accounts.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500">No Cosmos DB accounts found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {showCreate && <CreateCosmosModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
