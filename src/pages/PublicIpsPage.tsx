import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  PageHeader,
  TabBar,
  SectionCard,
  Modal,
  CreateWizardModal,
  ReviewSection,
  TagsDisplay,
  TagsEditor,
  fmtDate,
} from './shared'
import type { KeyValueTag } from '../lib/simulator'

export default function PublicIpsPage() {
  const navigate = useNavigate()
  const { state, createPublicIp, createDnsZone, addDnsRecord } = useAzurePortal()
  const [tab, setTab] = useState('Public IP addresses')
  const [filterIp, setFilterIp] = useState('')
  const [filterDns, setFilterDns] = useState('')
  const [showCreateIp, setShowCreateIp] = useState(false)
  const [showCreateZone, setShowCreateZone] = useState(false)
  const [showAddRecord, setShowAddRecord] = useState(false)
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null)
  const [ipStep, setIpStep] = useState(0)
  const [zoneStep, setZoneStep] = useState(0)
  const [ipTags, setIpTags] = useState<KeyValueTag[]>([])
  const [zoneTags, setZoneTags] = useState<KeyValueTag[]>([])
  const [ipTier, setIpTier] = useState('Regional')
  const [ipRoutingPreference, setIpRoutingPreference] = useState('Microsoft network')
  const [zoneScope, setZoneScope] = useState('Public DNS zone')
  const [ipErr, setIpErr] = useState('')
  const [zoneErr, setZoneErr] = useState('')

  const rgs = state.resourceGroups.map((r) => r.name)

  const [ipForm, setIpForm] = useState({ name: '', resourceGroup: '', location: '', assignment: 'Dynamic' as 'Static' | 'Dynamic', sku: 'Basic' as 'Basic' | 'Standard' })
  const [zoneForm, setZoneForm] = useState({ name: '', resourceGroup: '', location: '' })
  const [recordForm, setRecordForm] = useState({ name: '', recordType: 'A' as 'A' | 'CNAME' | 'TXT', value: '', ttl: 300 })

  const ipSteps = [
    {
      title: 'Basics',
      description: 'Choose the name, resource group, location, and allocation method.',
    },
    {
      title: 'Availability and routing',
      description: 'Set the IP tier and Azure routing preference.',
    },
    {
      title: 'Tags',
      description: 'Attach governance metadata before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the public IP configuration before provisioning.',
    },
  ]

  const zoneSteps = [
    {
      title: 'Basics',
      description: 'Choose the zone name, resource group, and DNS scope.',
    },
    {
      title: 'Tags',
      description: 'Attach governance metadata before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Review the DNS zone configuration before creating it.',
    },
  ]

  function handleCreateIp() {
    if (!ipForm.name.trim() || !ipForm.resourceGroup) {
      setIpErr('Name and resource group are required')
      return
    }

    createPublicIp({
      name: ipForm.name.trim(),
      resourceGroup: ipForm.resourceGroup,
      location: ipForm.location || 'East US',
      assignment: ipForm.assignment,
      sku: ipForm.sku,
      tags: ipTags,
    })
    setShowCreateIp(false)
    setIpStep(0)
    setIpTags([])
    setIpForm({ name: '', resourceGroup: '', location: '', assignment: 'Dynamic', sku: 'Basic' })
    setIpTier('Regional')
    setIpRoutingPreference('Microsoft network')
  }

  function handleCreateZone() {
    if (!zoneForm.name.trim() || !zoneForm.resourceGroup) {
      setZoneErr('Zone name and resource group are required')
      return
    }

    createDnsZone({
      domain: zoneForm.name.trim(),
      resourceGroup: zoneForm.resourceGroup,
      location: 'Global',
      tags: zoneTags,
    })
    setShowCreateZone(false)
    setZoneStep(0)
    setZoneTags([])
    setZoneForm({ name: '', resourceGroup: '', location: '' })
    setZoneScope('Public DNS zone')
  }

  function handleAddRecord() {
    if (!selectedZoneId || !recordForm.name.trim()) return
    addDnsRecord(selectedZoneId, {
      name: recordForm.name.trim(),
      recordType: recordForm.recordType,
      value: recordForm.value,
      ttl: recordForm.ttl,
    })
    setShowAddRecord(false)
    setRecordForm({ name: '', recordType: 'A', value: '', ttl: 300 })
  }

  function handleNextIp() {
    if (ipStep === 0 && (!ipForm.name.trim() || !ipForm.resourceGroup)) {
      setIpErr('Name and resource group are required')
      return
    }

    setIpErr('')
    setIpStep((current) => Math.min(current + 1, ipSteps.length - 1))
  }

  function handleNextZone() {
    if (zoneStep === 0 && (!zoneForm.name.trim() || !zoneForm.resourceGroup)) {
      setZoneErr('Zone name and resource group are required')
      return
    }

    setZoneErr('')
    setZoneStep((current) => Math.min(current + 1, zoneSteps.length - 1))
  }

  const filteredIps = state.publicIps.filter((ip) => ip.name.toLowerCase().includes(filterIp.toLowerCase()))
  const filteredZones = state.dnsZones.filter((z) => z.name.toLowerCase().includes(filterDns.toLowerCase()))

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader title="Networking" subtitle="Public IP addresses and DNS zones" />

      <TabBar tabs={['Public IP addresses', 'DNS zones']} active={tab} onChange={setTab} />

      {tab === 'Public IP addresses' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input value={filterIp} onChange={(e) => setFilterIp(e.target.value)}
              placeholder="Filter by name…" className="w-full max-w-sm" />
            <button className="btn-primary whitespace-nowrap" onClick={() => setShowCreateIp(true)}>+ Create</button>
          </div>
          <div className="border border-gray-700/40 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-800/60">
                <tr>{['Name','IP address','Assignment','SKU','Linked to','Location','Created'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {filteredIps.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No public IPs</td></tr>
                )}
                {filteredIps.map((ip) => (
                  <tr
                    key={ip.id}
                    onClick={() => void navigate(`/public-ips/${ip.id}`)}
                    className="cursor-pointer border-t border-gray-700/30 hover:bg-gray-700/20"
                  >
                    <td className="px-4 py-2.5 text-blue-400 font-medium">{ip.name}</td>
                    <td className="px-4 py-2.5 font-mono text-sm">{ip.ipAddress ?? '—'}</td>
                    <td className="px-4 py-2.5">{ip.assignment}</td>
                    <td className="px-4 py-2.5">{ip.sku}</td>
                    <td className="px-4 py-2.5">{ip.linkedVmId ?? '—'}</td>
                    <td className="px-4 py-2.5">{ip.location}</td>
                    <td className="px-4 py-2.5 text-gray-400">{fmtDate(ip.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'DNS zones' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input value={filterDns} onChange={(e) => setFilterDns(e.target.value)}
              placeholder="Filter by name…" className="w-full max-w-sm" />
            <button className="btn-primary whitespace-nowrap" onClick={() => setShowCreateZone(true)}>+ Create zone</button>
          </div>
          {filteredZones.map((zone) => (
            <SectionCard key={zone.id}>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() => void navigate(`/dns-zones/${zone.id}`)}
                    className="text-left text-sm font-semibold text-blue-400 hover:text-blue-300"
                  >
                    {zone.name}
                  </button>
                  <p className="mt-1 text-xs text-gray-400">{zone.recordSets.length} record sets</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="btn-secondary text-xs"
                    onClick={() => void navigate(`/dns-zones/${zone.id}`)}
                  >
                    View details
                  </button>
                  <button
                    className="btn-secondary text-xs"
                    onClick={() => { setSelectedZoneId(zone.id); setShowAddRecord(true) }}
                  >
                    + Add record
                  </button>
                </div>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr>{['Name','Type','Value','TTL'].map((h) => (
                    <th key={h} className="px-3 py-1.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {zone.recordSets.length === 0 && (
                    <tr><td colSpan={4} className="px-3 py-4 text-gray-500 text-center">No records</td></tr>
                  )}
                  {zone.recordSets.map((r) => (
                    <tr key={r.id} className="border-t border-gray-700/30">
                      <td className="px-3 py-1.5 font-mono text-xs">{r.name}</td>
                      <td className="px-3 py-1.5"><span className="px-1.5 py-0.5 bg-blue-900/30 text-blue-400 rounded text-xs">{r.recordType}</span></td>
                      <td className="px-3 py-1.5 font-mono text-xs text-gray-300">{r.value}</td>
                      <td className="px-3 py-1.5 text-gray-400 text-xs">{r.ttl}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </SectionCard>
          ))}
          {filteredZones.length === 0 && <p className="text-gray-500 text-sm">No DNS zones found.</p>}
        </div>
      )}

      {/* Create Public IP Modal */}
      {showCreateIp && (
        <CreateWizardModal
          title="Create public IP address"
          subtitle="Public IP addresses publish Azure endpoints with static or dynamic allocation and Azure routing controls."
          steps={ipSteps}
          activeStep={ipStep}
          onStepChange={setIpStep}
          onClose={() => {
            setShowCreateIp(false)
            setIpStep(0)
          }}
          onBack={() => setIpStep((current) => Math.max(current - 1, 0))}
          onNext={handleNextIp}
          onSubmit={handleCreateIp}
        >
          {ipStep === 0 && (
            <SectionCard title="Project details">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-gray-400">Name *</label>
                  <input value={ipForm.name} onChange={(e) => setIpForm({...ipForm, name: e.target.value})} />
                  {ipErr && <p className="mt-1 text-xs text-red-400">{ipErr}</p>}
                </div>
                <div><label className="mb-1 block text-xs text-gray-400">Resource group</label>
                  <select value={ipForm.resourceGroup} onChange={(e) => setIpForm({...ipForm, resourceGroup: e.target.value})}>
                    <option value="">Select…</option>{rgs.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div><label className="mb-1 block text-xs text-gray-400">Location</label>
                  <select value={ipForm.location} onChange={(e) => setIpForm({...ipForm, location: e.target.value})}>
                    <option value="">Select…</option>{state.regions?.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div><label className="mb-1 block text-xs text-gray-400">Assignment</label>
                  <select value={ipForm.assignment} onChange={(e) => setIpForm({...ipForm, assignment: e.target.value as 'Static' | 'Dynamic'})}>
                    {['Dynamic','Static'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div><label className="mb-1 block text-xs text-gray-400">SKU</label>
                  <select value={ipForm.sku} onChange={(e) => setIpForm({...ipForm, sku: e.target.value as 'Basic' | 'Standard'})}>
                    {['Basic','Standard'].map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
              </div>
            </SectionCard>
          )}

          {ipStep === 1 && (
            <SectionCard title="Availability and routing">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Tier</label>
                  <select value={ipTier} onChange={(e) => setIpTier(e.target.value)}>
                    {['Regional', 'Global'].map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Routing preference</label>
                  <select value={ipRoutingPreference} onChange={(e) => setIpRoutingPreference(e.target.value)}>
                    {['Microsoft network', 'Internet'].map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
              </div>
            </SectionCard>
          )}

          {ipStep === 2 && (
            <SectionCard title="Tags">
              <TagsEditor tags={ipTags} onChange={setIpTags} />
            </SectionCard>
          )}

          {ipStep === 3 && (
            <div className="space-y-5">
              <ReviewSection
                title="Basics"
                items={[
                  { label: 'Name', value: ipForm.name || '—' },
                  { label: 'Resource group', value: ipForm.resourceGroup || '—' },
                  { label: 'Location', value: ipForm.location || 'East US' },
                  { label: 'Assignment', value: ipForm.assignment },
                  { label: 'SKU', value: ipForm.sku },
                ]}
              />
              <ReviewSection
                title="Routing"
                items={[
                  { label: 'Tier', value: ipTier },
                  { label: 'Routing preference', value: ipRoutingPreference },
                ]}
              />
              <SectionCard title="Tags">
                <TagsDisplay tags={ipTags.filter((tag) => tag.key.trim() && tag.value.trim())} />
              </SectionCard>
            </div>
          )}
        </CreateWizardModal>
      )}

      {/* Create DNS Zone Modal */}
      {showCreateZone && (
        <CreateWizardModal
          title="Create DNS zone"
          subtitle="DNS zones host records for Azure-connected applications, public services, and endpoint naming."
          steps={zoneSteps}
          activeStep={zoneStep}
          onStepChange={setZoneStep}
          onClose={() => {
            setShowCreateZone(false)
            setZoneStep(0)
          }}
          onBack={() => setZoneStep((current) => Math.max(current - 1, 0))}
          onNext={handleNextZone}
          onSubmit={handleCreateZone}
        >
          {zoneStep === 0 && (
            <SectionCard title="Project details">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs text-gray-400">Zone name *</label>
                  <input value={zoneForm.name} onChange={(e) => setZoneForm({...zoneForm, name: e.target.value})} placeholder="contoso.com" />
                  {zoneErr && <p className="mt-1 text-xs text-red-400">{zoneErr}</p>}
                </div>
                <div><label className="mb-1 block text-xs text-gray-400">Resource group</label>
                  <select value={zoneForm.resourceGroup} onChange={(e) => setZoneForm({...zoneForm, resourceGroup: e.target.value})}>
                    <option value="">Select…</option>{rgs.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-gray-400">Scope</label>
                  <select value={zoneScope} onChange={(e) => setZoneScope(e.target.value)}>
                    {['Public DNS zone', 'Private DNS zone (not simulated)'].map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
              </div>
            </SectionCard>
          )}

          {zoneStep === 1 && (
            <SectionCard title="Tags">
              <TagsEditor tags={zoneTags} onChange={setZoneTags} />
            </SectionCard>
          )}

          {zoneStep === 2 && (
            <div className="space-y-5">
              <ReviewSection
                title="Basics"
                items={[
                  { label: 'Zone name', value: zoneForm.name || '—' },
                  { label: 'Resource group', value: zoneForm.resourceGroup || '—' },
                  { label: 'Scope', value: zoneScope },
                  { label: 'Location', value: 'Global' },
                ]}
              />
              <SectionCard title="Tags">
                <TagsDisplay tags={zoneTags.filter((tag) => tag.key.trim() && tag.value.trim())} />
              </SectionCard>
            </div>
          )}
        </CreateWizardModal>
      )}

      {/* Add DNS Record Modal */}
      {showAddRecord && <Modal onClose={() => setShowAddRecord(false)} title="Add record set" size="sm">
        <div className="space-y-4">
          <div><label>Name</label><input value={recordForm.name} onChange={(e) => setRecordForm({...recordForm, name: e.target.value})} /></div>
          <div><label>Type</label>
            <select value={recordForm.recordType} onChange={(e) => setRecordForm({...recordForm, recordType: e.target.value as 'A' | 'CNAME' | 'TXT'})}>
              {['A','CNAME','TXT'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label>Value</label><input value={recordForm.value} onChange={(e) => setRecordForm({...recordForm, value: e.target.value})} /></div>
          <div><label>TTL (seconds)</label>
            <input type="number" value={recordForm.ttl} onChange={(e) => setRecordForm({...recordForm, ttl: Number(e.target.value)})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowAddRecord(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleAddRecord}>Add</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}
