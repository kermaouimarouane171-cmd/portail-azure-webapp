import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, StatusBadge, CreateWizardModal, TagsEditor, ReviewSection, TagsDisplay, SectionCard, fmtDate } from './shared'
import type { KeyValueTag } from '../lib/simulator'

function CreateRGModal({ onClose }: { onClose: () => void }) {
  const { state, createResourceGroup } = useAzurePortal()
  const [name, setName]   = useState('')
  const [sub,  setSub]    = useState(state.subscriptions[0])
  const [loc,  setLoc]    = useState(state.regions[0])
  const [err,  setErr]    = useState('')
  const [step, setStep]   = useState(0)
  const [tags, setTags]   = useState<KeyValueTag[]>([])

  const steps = [
    {
      title: 'Basics',
      description: 'Choose the subscription, name, and Azure region for the new resource group.',
    },
    {
      title: 'Tags',
      description: 'Add cost, ownership, or environment tags before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Validate the deployment scope before creating the resource group.',
    },
  ]

  function handleCreate() {
    if (!name.trim()) { setErr('Name is required'); return }
    createResourceGroup({ name: name.trim(), subscription: sub, location: loc, tags })
    onClose()
  }

  function handleNext() {
    if (step === 0 && !name.trim()) {
      setErr('Name is required')
      return
    }

    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create resource group"
      subtitle="Azure resource groups organize related resources into a shared lifecycle boundary."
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
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs text-gray-400">Resource group name *</label>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    setErr('')
                  }}
                  placeholder="e.g. training-rg-eastus"
                  className="w-full text-sm"
                />
                {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Subscription</label>
                <select value={sub} onChange={(e) => setSub(e.target.value)} className="w-full text-sm">
                  {state.subscriptions.map((subscription) => <option key={subscription}>{subscription}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Region</label>
                <select value={loc} onChange={(e) => setLoc(e.target.value)} className="w-full text-sm">
                  {state.regions.map((region) => <option key={region}>{region}</option>)}
                </select>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="What Azure will deploy">
            <p className="text-sm leading-6 text-gray-300">
              The simulator will provision a logical container for related resources, role assignments,
              activity history, and shared monitoring scope in the selected region.
            </p>
          </SectionCard>
        </div>
      )}

      {step === 1 && (
        <SectionCard title="Resource tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Tags help classify this resource group by environment, owner, application, or cost center.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Name', value: name || '—' },
              { label: 'Subscription', value: sub },
              { label: 'Region', value: loc },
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

export default function ResourceGroupsPage() {
  const { state } = useAzurePortal()
  const navigate  = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const groups = state.resourceGroups.filter((g) =>
    g.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Resource groups"
        subtitle={`${state.resourceGroups.length} resource groups`}
        onAdd={() => setShowCreate(true)}
        addLabel="Create"
      />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter resource groups…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900 z-10">
            <tr className="border-b border-gray-700 text-left">
              {['Name','Subscription','Location','Status','Tags','Updated'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.id} onClick={() => void navigate(`/resource-groups/${g.id}`)}
                className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                <td className="px-4 py-3 text-blue-400 font-medium">{g.name}</td>
                <td className="px-4 py-3 text-gray-400">{g.subscription}</td>
                <td className="px-4 py-3 text-gray-400">{g.location}</td>
                <td className="px-4 py-3"><StatusBadge status={g.status} /></td>
                <td className="px-4 py-3 text-gray-400">{g.tags.map((t) => `${t.key}:${t.value}`).join(', ') || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{fmtDate(g.updatedAt)}</td>
              </tr>
            ))}
            {groups.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500">No resource groups found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateRGModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
