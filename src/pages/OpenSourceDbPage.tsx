import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, StatusBadge, CreateWizardModal, ReviewSection, SectionCard, TagsDisplay, TagsEditor, fmtDate } from './shared'
import type { KeyValueTag } from '../lib/simulator'

export default function OpenSourceDbPage() {
  const navigate = useNavigate()
  const { state, createOpenSourceDatabase } = useAzurePortal()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<KeyValueTag[]>([])
  const [form, setForm] = useState({
    name: '', resourceGroup: '', location: '', engine: 'PostgreSQL Flexible Server' as 'PostgreSQL Flexible Server' | 'MySQL Flexible Server',
    computeTier: 'Burstable', backupRetention: 7, highAvailability: false,
  })
  const [publicAccess, setPublicAccess] = useState(true)
  const [geoBackup, setGeoBackup] = useState(true)
  const [err, setErr] = useState('')

  const engines: Array<'PostgreSQL Flexible Server' | 'MySQL Flexible Server'> = ['PostgreSQL Flexible Server', 'MySQL Flexible Server']
  const tiers = ['Burstable', 'GeneralPurpose', 'MemoryOptimized']
  const rgs = state.resourceGroups.map((r) => r.name)
  const steps = [
    {
      title: 'Basics',
      description: 'Choose the flexible server name, engine, region, and resource group.',
    },
    {
      title: 'Compute + storage',
      description: 'Select the compute tier, retention policy, and storage defaults.',
    },
    {
      title: 'Networking + availability',
      description: 'Set public connectivity and high availability posture.',
    },
    {
      title: 'Tags',
      description: 'Add governance metadata before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the flexible server configuration before provisioning.',
    },
  ]

  const filtered = state.openSourceDatabases.filter(
    (d) => d.name.toLowerCase().includes(filter.toLowerCase())
  )

  function handleCreate() {
    if (!form.name.trim() || !form.resourceGroup) {
      setErr('Name and resource group are required')
      return
    }

    createOpenSourceDatabase({
      name: form.name.trim(),
      resourceGroup: form.resourceGroup,
      location: form.location || state.regions[0] || 'East US',
      engine: form.engine,
      computeTier: form.computeTier,
      backupRetention: form.backupRetention,
      highAvailability: form.highAvailability,
      tags,
    })
    setShowCreate(false)
    setStep(0)
    setTags([])
    setForm({ name: '', resourceGroup: '', location: '', engine: 'PostgreSQL Flexible Server', computeTier: 'Burstable', backupRetention: 7, highAvailability: false })
    setPublicAccess(true)
    setGeoBackup(true)
  }

  function handleNext() {
    if (step === 0 && (!form.name.trim() || !form.resourceGroup)) {
      setErr('Name and resource group are required')
      return
    }

    setErr('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader title="Open-source databases" subtitle="Managed PostgreSQL and MySQL flexible servers"
        onAdd={() => setShowCreate(true)} />

      <input value={filter} onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter by name…" className="w-full max-w-sm" />

      <div className="border border-gray-700/40 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/60">
            <tr>{['Name','Engine','Tier','HA','Location','Status','Created'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No databases found</td></tr>
            )}
            {filtered.map((db) => (
              <tr
                key={db.id}
                onClick={() => void navigate(`/open-source-databases/${db.id}`)}
                className="cursor-pointer border-t border-gray-700/30 hover:bg-gray-700/20"
              >
                <td className="px-4 py-2.5 text-blue-400 font-medium">{db.name}</td>
                <td className="px-4 py-2.5">{db.engine}</td>
                <td className="px-4 py-2.5">{db.computeTier}</td>
                <td className="px-4 py-2.5">{db.highAvailability ? 'Yes' : 'No'}</td>
                <td className="px-4 py-2.5">{db.location}</td>
                <td className="px-4 py-2.5"><StatusBadge status="Succeeded" /></td>
                <td className="px-4 py-2.5 text-gray-400">{fmtDate(db.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <CreateWizardModal
          title="Create open-source database"
          subtitle="Flexible Server deploys managed PostgreSQL or MySQL instances with platform backups and high availability options."
          steps={steps}
          activeStep={step}
          onStepChange={setStep}
          onClose={() => {
            setShowCreate(false)
            setStep(0)
          }}
          onBack={() => setStep((current) => Math.max(current - 1, 0))}
          onNext={handleNext}
          onSubmit={handleCreate}
        >
          {step === 0 && (
            <SectionCard title="Project details">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-gray-400">Server name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Resource group</label>
                  <select value={form.resourceGroup} onChange={(e) => setForm({ ...form, resourceGroup: e.target.value })}>
                    <option value="">Select…</option>{rgs.map((resourceGroup) => <option key={resourceGroup}>{resourceGroup}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Location</label>
                  <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
                    <option value="">Select…</option>{state.regions?.map((region) => <option key={region}>{region}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-gray-400">Engine</label>
                  <select value={form.engine} onChange={(e) => setForm({ ...form, engine: e.target.value as 'PostgreSQL Flexible Server' | 'MySQL Flexible Server' })}>
                    {engines.map((engine) => <option key={engine}>{engine}</option>)}
                  </select>
                </div>
              </div>
            </SectionCard>
          )}

          {step === 1 && (
            <SectionCard title="Compute and backup">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Compute tier</label>
                  <select value={form.computeTier} onChange={(e) => setForm({ ...form, computeTier: e.target.value })}>
                    {tiers.map((tier) => <option key={tier}>{tier}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Backup retention (days)</label>
                  <input
                    type="number"
                    min={7}
                    max={35}
                    value={form.backupRetention}
                    onChange={(e) => setForm({ ...form, backupRetention: Number(e.target.value) })}
                  />
                </div>
              </div>
            </SectionCard>
          )}

          {step === 2 && (
            <SectionCard title="Networking and availability">
              <div className="space-y-3">
                <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                  <input type="checkbox" checked={form.highAvailability} onChange={(e) => setForm({ ...form, highAvailability: e.target.checked })} />
                  Enable high availability
                </label>
                <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                  <input type="checkbox" checked={publicAccess} onChange={(e) => setPublicAccess(e.target.checked)} />
                  Enable public access from allowed Azure endpoints
                </label>
                <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                  <input type="checkbox" checked={geoBackup} onChange={(e) => setGeoBackup(e.target.checked)} />
                  Keep geo-redundant backup capability enabled
                </label>
              </div>
            </SectionCard>
          )}

          {step === 3 && (
            <SectionCard title="Tags">
              <p className="mb-4 text-sm leading-6 text-gray-400">
                Apply ownership and environment metadata before deployment.
              </p>
              <TagsEditor tags={tags} onChange={setTags} />
            </SectionCard>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <ReviewSection
                title="Basics"
                items={[
                  { label: 'Server name', value: form.name || '—' },
                  { label: 'Resource group', value: form.resourceGroup || '—' },
                  { label: 'Location', value: form.location || state.regions[0] || 'East US' },
                  { label: 'Engine', value: form.engine },
                ]}
              />
              <ReviewSection
                title="Configuration"
                items={[
                  { label: 'Compute tier', value: form.computeTier },
                  { label: 'Backup retention', value: `${form.backupRetention} days` },
                  { label: 'High availability', value: form.highAvailability ? 'Enabled' : 'Disabled' },
                  { label: 'Public access', value: publicAccess ? 'Enabled' : 'Disabled' },
                  { label: 'Geo backup', value: geoBackup ? 'Enabled' : 'Disabled' },
                ]}
              />
              <SectionCard title="Tags">
                <TagsDisplay tags={tags.filter((tag) => tag.key.trim() && tag.value.trim())} />
              </SectionCard>
            </div>
          )}
        </CreateWizardModal>
      )}
    </div>
  )
}
