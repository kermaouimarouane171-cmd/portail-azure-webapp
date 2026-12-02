import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, StatusBadge, CreateWizardModal, ReviewSection, SectionCard, TagsDisplay, TagsEditor, fmtDate } from './shared'
import type { KeyValueTag } from '../lib/simulator'

export default function KeyVaultsPage() {
  const navigate = useNavigate()
  const { state, createKeyVault } = useAzurePortal()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<KeyValueTag[]>([])
  const [form, setForm] = useState<{
    name: string
    resourceGroup: string
    location: string
    pricingTier: 'Standard' | 'Premium'
  }>({
    name: '', resourceGroup: '', location: '', pricingTier: 'Standard',
  })
  const [roleBasedAccess, setRoleBasedAccess] = useState(true)
  const [publicNetworkAccess, setPublicNetworkAccess] = useState(true)
  const [purgeProtection, setPurgeProtection] = useState(true)
  const [err, setErr] = useState('')

  const rgs = state.resourceGroups.map((r) => r.name)
  const steps = [
    {
      title: 'Basics',
      description: 'Choose the vault name, resource group, region, and pricing tier.',
    },
    {
      title: 'Access configuration',
      description: 'Set the access permission model and protection defaults.',
    },
    {
      title: 'Networking',
      description: 'Choose the network access posture for the vault endpoint.',
    },
    {
      title: 'Tags',
      description: 'Add governance metadata before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the vault configuration before creating it.',
    },
  ]

  const filtered = state.keyVaults.filter(
    (v) => v.name.toLowerCase().includes(filter.toLowerCase())
  )

  function handleCreate() {
    if (!form.name.trim() || !form.resourceGroup) {
      setErr('Name and resource group are required')
      return
    }

    createKeyVault({
      name: form.name.trim(),
      resourceGroup: form.resourceGroup,
      location: form.location || 'East US',
      pricingTier: form.pricingTier,
      tags,
    })
    setShowCreate(false)
    setStep(0)
    setTags([])
    setForm({ name: '', resourceGroup: '', location: '', pricingTier: 'Standard' })
    setRoleBasedAccess(true)
    setPublicNetworkAccess(true)
    setPurgeProtection(true)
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
      <PageHeader title="Key vaults" subtitle="Safeguard cryptographic keys and other secrets"
        onAdd={() => setShowCreate(true)} />

      <input value={filter} onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter by name…" className="w-full max-w-sm" />

      <div className="border border-gray-700/40 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/60">
            <tr>{['Name','Pricing tier','Secrets','Keys','Location','Status','Created'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No key vaults found</td></tr>
            )}
            {filtered.map((vault) => (
              <tr key={vault.id} onClick={() => void navigate(`/key-vaults/${vault.id}`)}
                className="border-t border-gray-700/30 hover:bg-gray-700/20 cursor-pointer">
                <td className="px-4 py-2.5 text-blue-400 font-medium">{vault.name}</td>
                <td className="px-4 py-2.5">{vault.pricingTier}</td>
                <td className="px-4 py-2.5">{vault.secrets.length}</td>
                <td className="px-4 py-2.5">{vault.keys.length}</td>
                <td className="px-4 py-2.5">{vault.location}</td>
                <td className="px-4 py-2.5"><StatusBadge status="Succeeded" /></td>
                <td className="px-4 py-2.5 text-gray-400">{fmtDate(vault.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <CreateWizardModal
          title="Create key vault"
          subtitle="Key Vault secures secrets, keys, and certificates behind Azure identity and network controls."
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
                  <label className="mb-1 block text-xs text-gray-400">Vault name *</label>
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
                  <label className="mb-1 block text-xs text-gray-400">Pricing tier</label>
                  <select value={form.pricingTier} onChange={(e) => setForm({ ...form, pricingTier: e.target.value as 'Standard' | 'Premium' })}>
                    {['Standard','Premium'].map((tier) => <option key={tier}>{tier}</option>)}
                  </select>
                </div>
              </div>
            </SectionCard>
          )}

          {step === 1 && (
            <SectionCard title="Permission model">
              <div className="space-y-3">
                <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                  <input type="checkbox" checked={roleBasedAccess} onChange={(e) => setRoleBasedAccess(e.target.checked)} />
                  Use Azure role-based access control
                </label>
                <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                  <input type="checkbox" checked={purgeProtection} onChange={(e) => setPurgeProtection(e.target.checked)} />
                  Enable purge protection
                </label>
              </div>
            </SectionCard>
          )}

          {step === 2 && (
            <SectionCard title="Networking">
              <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
                <input type="checkbox" checked={publicNetworkAccess} onChange={(e) => setPublicNetworkAccess(e.target.checked)} />
                Allow public network access to the vault endpoint
              </label>
            </SectionCard>
          )}

          {step === 3 && (
            <SectionCard title="Tags">
              <p className="mb-4 text-sm leading-6 text-gray-400">
                Add governance tags for ownership, cost allocation, or environment tracking.
              </p>
              <TagsEditor tags={tags} onChange={setTags} />
            </SectionCard>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <ReviewSection
                title="Basics"
                items={[
                  { label: 'Name', value: form.name || '—' },
                  { label: 'Resource group', value: form.resourceGroup || '—' },
                  { label: 'Location', value: form.location || 'East US' },
                  { label: 'Pricing tier', value: form.pricingTier },
                ]}
              />
              <ReviewSection
                title="Access and protection"
                items={[
                  { label: 'RBAC permission model', value: roleBasedAccess ? 'Enabled' : 'Disabled' },
                  { label: 'Purge protection', value: purgeProtection ? 'Enabled' : 'Disabled' },
                  { label: 'Public network access', value: publicNetworkAccess ? 'Enabled' : 'Disabled' },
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
