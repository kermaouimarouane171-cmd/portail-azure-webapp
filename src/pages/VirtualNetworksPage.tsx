import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, CreateWizardModal, ReviewSection, SectionCard, TagsEditor, TagsDisplay } from './shared'
import type { KeyValueTag } from '../lib/simulator'

function CreateVNetModal({ onClose }: { onClose: () => void }) {
  const { state, createVirtualNetwork } = useAzurePortal()
  const [name, setName]   = useState('')
  const [rg,   setRg]     = useState(state.resourceGroups[0]?.name ?? '')
  const [loc,  setLoc]    = useState(state.regions[0])
  const [addr, setAddr]   = useState('10.0.0.0/16')
  const [subnets, setSubnets] = useState([{ name: 'default', addressRange: '10.0.1.0/24' }])
  const [step, setStep]   = useState(0)
  const [tags, setTags]   = useState<KeyValueTag[]>([])
  const [bastion, setBastion] = useState(false)
  const [ddos, setDdos] = useState(false)
  const [privateEndpoints, setPrivateEndpoints] = useState(true)
  const [err, setErr] = useState('')

  const steps = [
    {
      title: 'Basics',
      description: 'Set the project scope and target region for the virtual network.',
    },
    {
      title: 'IP addresses',
      description: 'Define the address space and the initial subnet layout.',
    },
    {
      title: 'Security',
      description: 'Apply Azure-style networking defaults for access and protection.',
    },
    {
      title: 'Tags',
      description: 'Attach governance tags to the network resource.',
    },
    {
      title: 'Review + create',
      description: 'Review the network topology before deployment.',
    },
  ]

  function handleCreate() {
    if (!name.trim()) {
      setErr('Name is required')
      return
    }

    createVirtualNetwork({
      name: name.trim(),
      resourceGroup: rg,
      location: loc,
      addressSpace: addr,
      subnets: subnets.filter((subnet) => subnet.name.trim() && subnet.addressRange.trim()),
      tags,
    })
    onClose()
  }

  function handleNext() {
    if (step === 0 && !name.trim()) {
      setErr('Name is required')
      return
    }

    if (step === 1 && !subnets.some((subnet) => subnet.name.trim() && subnet.addressRange.trim())) {
      setErr('At least one subnet is required')
      return
    }

    setErr('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create virtual network"
      subtitle="Virtual networks isolate Azure resources and define the private IP topology for your workloads."
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={onClose}
      onBack={() => setStep((current) => Math.max(current - 1, 0))}
      onNext={handleNext}
      onSubmit={handleCreate}
      submitTourId="vnet-wizard-submit"
      lastStepNavTourId="vnet-wizard-review-nav"
    >
      {step === 0 && (
        <SectionCard title="Project details">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs text-gray-400">Virtual network name *</label>
              <input
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setErr('')
                }}
                data-tour="vnet-wizard-name"
                placeholder="e.g. vnet-training"
                className="w-full text-sm"
              />
              {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Resource group</label>
              <select value={rg} onChange={(e) => setRg(e.target.value)} className="w-full text-sm">
                {state.resourceGroups.map((group) => <option key={group.name}>{group.name}</option>)}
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
      )}

      {step === 1 && (
        <div className="space-y-5">
          <SectionCard title="Address space">
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs text-gray-400">IPv4 address space</label>
                <input value={addr} onChange={(e) => setAddr(e.target.value)} className="w-full max-w-sm text-sm" />
              </div>
            </div>
          </SectionCard>
          <SectionCard title="Subnets">
            <div className="space-y-3">
              {subnets.map((subnet, index) => (
                <div key={index} className="grid gap-3 rounded-lg border border-gray-700/50 bg-gray-900/35 p-4 md:grid-cols-[1fr_1fr_auto]">
                  <input
                    value={subnet.name}
                    onChange={(e) => {
                      const next = [...subnets]
                      next[index] = { ...subnet, name: e.target.value }
                      setSubnets(next)
                    }}
                    data-tour="vnet-wizard-subnet-name"
                    placeholder="Subnet name"
                    className="text-sm"
                  />
                  <input
                    value={subnet.addressRange}
                    onChange={(e) => {
                      const next = [...subnets]
                      next[index] = { ...subnet, addressRange: e.target.value }
                      setSubnets(next)
                    }}
                    placeholder="Address range"
                    className="text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setSubnets(subnets.filter((_, subnetIndex) => subnetIndex !== index))}
                    disabled={subnets.length === 1}
                    className="rounded border border-gray-600 px-3 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSubnets([...subnets, { name: '', addressRange: '' }])}
                data-tour="vnet-wizard-add-subnet"
                className="text-sm text-blue-400 transition-colors hover:text-blue-300"
              >
                + Add subnet
              </button>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 2 && (
        <SectionCard title="Security defaults">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={bastion} onChange={(e) => setBastion(e.target.checked)} data-tour="vnet-wizard-bastion" />
              Enable Azure Bastion later for secure administrative access
            </label>
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={ddos} onChange={(e) => setDdos(e.target.checked)} />
              Enable DDoS Network Protection plan association
            </label>
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={privateEndpoints}
                onChange={(e) => setPrivateEndpoints(e.target.checked)}
              />
              Prepare the VNet for private endpoint workloads
            </label>
          </div>
        </SectionCard>
      )}

      {step === 3 && (
        <SectionCard title="Tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Apply tags for environment, application ownership, or chargeback.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Name', value: name || '—' },
              { label: 'Resource group', value: rg || '—' },
              { label: 'Region', value: loc },
              { label: 'Address space', value: addr },
            ]}
          />
          <ReviewSection
            title="Topology"
            items={subnets
              .filter((subnet) => subnet.name.trim() && subnet.addressRange.trim())
              .map((subnet, index) => ({
                label: `Subnet ${index + 1}`,
                value: `${subnet.name} · ${subnet.addressRange}`,
              }))}
          />
          <ReviewSection
            title="Security posture"
            items={[
              { label: 'Azure Bastion ready', value: bastion ? 'Yes' : 'No' },
              { label: 'DDoS protection', value: ddos ? 'Enabled' : 'Disabled' },
              { label: 'Private endpoints', value: privateEndpoints ? 'Ready' : 'Not configured' },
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

export default function VirtualNetworksPage() {
  const { state } = useAzurePortal()
  const navigate  = useNavigate()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const vnets = state.virtualNetworks.filter((v) =>
    v.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Virtual networks" subtitle={`${state.virtualNetworks.length} virtual networks`}
        onAdd={() => setShowCreate(true)} addLabel="Create" addTourId="vnet-create-button" />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter virtual networks…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="border-b border-gray-700 text-left">
              {['Name','Resource group','Location','Address space','Subnets','Peerings'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vnets.map((v) => (
              <tr key={v.id} onClick={() => void navigate(`/virtual-networks/${v.id}`)}
                className="border-b border-gray-700/40 hover:bg-gray-800/50 cursor-pointer transition-colors">
                <td className="px-4 py-3 text-blue-400 font-medium">{v.name}</td>
                <td className="px-4 py-3 text-gray-400">{v.resourceGroup}</td>
                <td className="px-4 py-3 text-gray-400">{v.location}</td>
                <td className="px-4 py-3 text-gray-400">{v.addressSpace}</td>
                <td className="px-4 py-3 text-gray-400">{v.subnets.length}</td>
                <td className="px-4 py-3 text-gray-400">{v.peerings.length}</td>
              </tr>
            ))}
            {vnets.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-500">No virtual networks found</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {showCreate && <CreateVNetModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
