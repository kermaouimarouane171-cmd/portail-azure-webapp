import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, CreateWizardModal, ReviewSection, SectionCard, TagsDisplay, TagsEditor, fmtDate } from './shared'
import { performanceOptions, redundancyOptions } from '../lib/simulator'
import type { KeyValueTag } from '../lib/simulator'

function CreateStorageModal({ onClose }: { onClose: () => void }) {
  const { state, createStorageAccount } = useAzurePortal()
  const [name, setName]   = useState('')
  const [rg,   setRg]     = useState(state.resourceGroups[0]?.name ?? '')
  const [loc,  setLoc]    = useState(state.regions[0])
  const [perf, setPerf]   = useState<'Standard' | 'Premium'>('Standard')
  const [red,  setRed]    = useState<'LRS' | 'GRS' | 'ZRS'>('LRS')
  const [err,  setErr]    = useState('')
  const [step, setStep]   = useState(0)
  const [tags, setTags]   = useState<KeyValueTag[]>([])
  const [networkAccess, setNetworkAccess] = useState('Enabled from all networks')
  const [secureTransfer, setSecureTransfer] = useState(true)
  const [allowBlobPublicAccess, setAllowBlobPublicAccess] = useState(false)

  const steps = [
    {
      title: 'Basics',
      description: 'Choose the subscription scope, resource group, account name, and region.',
    },
    {
      title: 'Redundancy + performance',
      description: 'Select the storage performance tier and replication model.',
    },
    {
      title: 'Networking',
      description: 'Set secure transfer defaults and network access posture.',
    },
    {
      title: 'Tags',
      description: 'Classify the storage account for cost and ownership reporting.',
    },
    {
      title: 'Review + create',
      description: 'Review the storage configuration before deployment.',
    },
  ]

  function handleCreate() {
    if (!name.trim()) { setErr('Name is required'); return }
    if (!/^[a-z0-9]{3,24}$/.test(name)) { setErr('3-24 lowercase alphanumeric characters only'); return }
    createStorageAccount({
      name: name.trim(),
      resourceGroup: rg,
      location: loc,
      performance: perf,
      redundancy: red,
      tags,
    })
    onClose()
  }

  function handleNext() {
    if (step === 0) {
      if (!name.trim()) {
        setErr('Name is required')
        return
      }

      if (!/^[a-z0-9]{3,24}$/.test(name)) {
        setErr('3-24 lowercase alphanumeric characters only')
        return
      }
    }

    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create storage account"
      subtitle="Storage accounts provide Blob, File, Queue, and Table services under a single Azure namespace."
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={onClose}
      onBack={() => setStep((current) => Math.max(current - 1, 0))}
      onNext={handleNext}
      onSubmit={handleCreate}
    >
      {step === 0 && (
        <div className="space-y-5">
          <SectionCard title="Project details">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-gray-400">Subscription</label>
                <select value={state.subscriptions[0]} disabled className="w-full text-sm opacity-80">
                  <option>{state.subscriptions[0]}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Resource group</label>
                <select value={rg} onChange={(e) => setRg(e.target.value)} className="w-full text-sm">
                  {state.resourceGroups.map((group) => <option key={group.name}>{group.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-gray-400">Storage account name *</label>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setErr('')
                  }}
                  placeholder="e.g. sttrainingassets"
                  className="w-full text-sm"
                />
                {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
                <p className="mt-1 text-xs text-gray-500">3-24 lowercase letters and numbers</p>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Primary region</label>
                <select value={loc} onChange={(e) => setLoc(e.target.value)} className="w-full text-sm">
                  {state.regions.map((region) => <option key={region}>{region}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Recommended for</label>
                <div className="rounded border border-gray-700/50 bg-gray-900/40 px-3 py-2 text-sm text-gray-300">
                  General purpose v2 workloads
                </div>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <ReviewSection
            title="Performance"
            items={[
              { label: 'Performance tier', value: perf },
              { label: 'Redundancy', value: red },
            ]}
          />
          <SectionCard title="Capacity and resilience">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-gray-400">Performance</label>
                <select value={perf} onChange={(e) => setPerf(e.target.value as 'Standard' | 'Premium')} className="w-full text-sm">
                  {performanceOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Redundancy</label>
                <select value={red} onChange={(e) => setRed(e.target.value as 'LRS' | 'GRS' | 'ZRS')} className="w-full text-sm">
                  {redundancyOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <SectionCard title="Network access">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-gray-400">Public network access</label>
                <select value={networkAccess} onChange={(e) => setNetworkAccess(e.target.value)} className="w-full text-sm">
                  {[
                    'Enabled from all networks',
                    'Enabled from selected virtual networks and IP addresses',
                    'Disabled',
                  ].map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/30 px-4 py-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={secureTransfer}
                  onChange={(e) => setSecureTransfer(e.target.checked)}
                />
                Require secure transfer for REST API operations
              </label>
              <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/30 px-4 py-3 text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={allowBlobPublicAccess}
                  onChange={(e) => setAllowBlobPublicAccess(e.target.checked)}
                />
                Allow Blob anonymous public read access
              </label>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 3 && (
        <SectionCard title="Tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Add optional metadata to align the simulator workflow with Azure governance practices.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Subscription', value: state.subscriptions[0] || '—' },
              { label: 'Resource group', value: rg || '—' },
              { label: 'Storage account name', value: name || '—' },
              { label: 'Region', value: loc },
            ]}
          />
          <ReviewSection
            title="Storage configuration"
            items={[
              { label: 'Performance', value: perf },
              { label: 'Redundancy', value: red },
              { label: 'Public network access', value: networkAccess },
              { label: 'Secure transfer required', value: secureTransfer ? 'Enabled' : 'Disabled' },
              { label: 'Blob public access', value: allowBlobPublicAccess ? 'Enabled' : 'Disabled' },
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

export default function StorageAccountsPage() {
  const { state } = useAzurePortal()
  const navigate  = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const accounts = state.storageAccounts.filter((a) =>
    a.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Storage accounts" subtitle={`${state.storageAccounts.length} storage accounts`}
        onAdd={() => setShowCreate(true)} addLabel="Create" />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter storage accounts…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="border-b border-gray-700 text-left">
              {['Name','Resource group','Location','Performance','Redundancy','Containers','Updated'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {accounts.map((a) => (
              <tr key={a.id} onClick={() => void navigate(`/storage-accounts/${a.id}`)}
                className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                <td className="px-4 py-3 text-blue-400 font-medium">{a.name}</td>
                <td className="px-4 py-3 text-gray-400">{a.resourceGroup}</td>
                <td className="px-4 py-3 text-gray-400">{a.location}</td>
                <td className="px-4 py-3 text-gray-400">{a.performance}</td>
                <td className="px-4 py-3 text-gray-400">{a.redundancy}</td>
                <td className="px-4 py-3 text-gray-400">{a.containers.length}</td>
                <td className="px-4 py-3 text-gray-500">{fmtDate(a.updatedAt)}</td>
              </tr>
            ))}
            {accounts.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No storage accounts found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {showCreate && <CreateStorageModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
