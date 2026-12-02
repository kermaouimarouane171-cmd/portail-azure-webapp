import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Play, Square, Trash2 } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  PageHeader, StatusBadge, Modal, ConfirmDialog, TagsEditor
} from './shared'
import {
  vmSizeOptions, vmImageOptions, availabilityOptions, diskTypeOptions, regions,
  subscriptions, vmWizardDefaults, type VmWizardState,
} from '../lib/simulator'

// ── VM Wizard ─────────────────────────────────────────────────────────────────
const WIZARD_TABS = ['Basics', 'Disks', 'Networking', 'Management', 'Advanced', 'Tags', 'Review']

function VmWizardModal({ onClose }: { onClose: () => void }) {
  const { state, createVirtualMachine } = useAzurePortal()
  const [tab, setTab] = useState(0)
  const [form, setForm] = useState<VmWizardState>(vmWizardDefaults)
  const [deploying, setDeploying] = useState(false)
  const [stage, setStage] = useState(0)
  const navigate = useNavigate()

  const stages = [
    'Validating configuration…',
    'Creating virtual machine…',
    'Configuring networking…',
    'Deployment complete!',
  ]

  function next() { setTab((t) => Math.min(t + 1, WIZARD_TABS.length - 1)) }
  function prev() { setTab((t) => Math.max(t - 1, 0)) }

  function updateBasics(key: keyof VmWizardState['basics'], val: string) {
    setForm({ ...form, basics: { ...form.basics, [key]: val } })
  }

  function handleDeploy() {
    setDeploying(true)
    setStage(0)
    let s = 0
    const iv = setInterval(() => {
      s++
      setStage(s)
      if (s >= stages.length - 1) {
        clearInterval(iv)
        setTimeout(() => {
          const vmId = createVirtualMachine(form)
          onClose()
          void navigate(`/virtual-machines/${vmId}`)
        }, 800)
      }
    }, 900)
  }

  const rgOptions = state.resourceGroups.map((g) => g.name)
  const vnetOptions = state.virtualNetworks.map((v) => v.name)

  return (
    <Modal title="Create virtual machine" onClose={onClose} size="xl">
      {deploying ? (
        <div className="flex flex-col items-center justify-center py-12 px-6 gap-6">
          <div className="w-14 h-14 rounded-full border-4 border-blue-500/30 border-t-blue-500 animate-spin" />
          <div className="text-center">
            <p className="text-white font-semibold mb-1">{stages[stage]}</p>
            <p className="text-gray-400 text-sm">Deploying {form.basics.name} in {form.basics.region}…</p>
          </div>
          <div className="w-full max-w-xs bg-gray-700 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((stage + 1) / stages.length) * 100}%` }} />
          </div>
        </div>
      ) : (
        <>
          {/* Tab nav */}
          <div className="flex border-b border-gray-700 px-5 overflow-x-auto">
            {WIZARD_TABS.map((t, i) => (
              <button key={t} onClick={() => setTab(i)}
                data-tour={`vm-wizard-tab-${t.toLowerCase()}`}
                className={clsx('px-4 py-3 text-sm border-b-2 transition-colors whitespace-nowrap -mb-px',
                  i === tab ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-400 hover:text-gray-200')}>
                {t}
              </button>
            ))}
          </div>

          <div className="px-5 py-4 min-h-64 overflow-y-auto">
            {/* Basics */}
            {tab === 0 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Subscription</label>
                    <select value={form.basics.subscription}
                      onChange={(e) => updateBasics('subscription', e.target.value)} className="w-full text-sm">
                      {subscriptions.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Resource group *</label>
                    <select value={form.basics.resourceGroup}
                      onChange={(e) => updateBasics('resourceGroup', e.target.value)} className="w-full text-sm">
                      {rgOptions.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Virtual machine name *</label>
                    <input value={form.basics.name}
                      onChange={(e) => updateBasics('name', e.target.value)}
                      data-tour="vm-wizard-name"
                      placeholder="e.g. training-vm1" className="w-full text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Region</label>
                    <select value={form.basics.region}
                      onChange={(e) => updateBasics('region', e.target.value)} className="w-full text-sm">
                      {regions.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Availability option</label>
                    <select value={form.basics.availability}
                      onChange={(e) => updateBasics('availability', e.target.value)} className="w-full text-sm">
                      {availabilityOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Image</label>
                    <select value={form.basics.image}
                      onChange={(e) => updateBasics('image', e.target.value)} className="w-full text-sm">
                      {vmImageOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-400 mb-1">VM size</label>
                    <select value={form.basics.size}
                      onChange={(e) => updateBasics('size', e.target.value)} className="w-full text-sm">
                      {vmSizeOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Disks */}
            {tab === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">OS disk type</label>
                  <select value={form.disks.osDiskType}
                    onChange={(e) => setForm({ ...form, disks: { ...form.disks, osDiskType: e.target.value } })}
                    className="w-64 text-sm">
                    {diskTypeOptions.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.disks.encryption}
                    onChange={(e) => setForm({ ...form, disks: { ...form.disks, encryption: e.target.checked } })}
                    className="w-4 h-4" />
                  <span className="text-sm text-gray-300">Enable encryption at host</span>
                </label>
              </div>
            )}

            {/* Networking */}
            {tab === 2 && (
              <div className="space-y-4" data-tour="vm-wizard-networking-tab">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Virtual network</label>
                  <select value={form.networking.virtualNetwork}
                    onChange={(e) => setForm({ ...form, networking: { ...form.networking, virtualNetwork: e.target.value } })}
                    className="w-64 text-sm">
                    {vnetOptions.map((v) => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Subnet</label>
                  <input value={form.networking.subnet}
                    onChange={(e) => setForm({ ...form, networking: { ...form.networking, subnet: e.target.value } })}
                    placeholder="frontend" className="w-64 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Public IP</label>
                  <input value={form.networking.publicIp}
                    onChange={(e) => setForm({ ...form, networking: { ...form.networking, publicIp: e.target.value } })}
                    placeholder="Create new" className="w-64 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">NIC security group</label>
                  <input value={form.networking.nicSecurityGroup}
                    onChange={(e) => setForm({ ...form, networking: { ...form.networking, nicSecurityGroup: e.target.value } })}
                    data-tour="vm-wizard-nsg"
                    placeholder="NSG name" className="w-64 text-sm" />
                </div>
              </div>
            )}

            {/* Management */}
            {tab === 3 && (
              <div className="space-y-3">
                {([
                  { key: 'autoShutdown' as const, label: 'Enable auto-shutdown' },
                  { key: 'monitoring'   as const, label: 'Enable Azure Monitor' },
                  { key: 'backup'       as const, label: 'Enable backup' },
                ]).map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={form.management[key]}
                      onChange={(e) => setForm({ ...form, management: { ...form.management, [key]: e.target.checked } })}
                      className="w-4 h-4" />
                    <span className="text-sm text-gray-300">{label}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Advanced */}
            {tab === 4 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Extensions</label>
                  <input value={form.advanced.extensions}
                    onChange={(e) => setForm({ ...form, advanced: { ...form.advanced, extensions: e.target.value } })}
                    placeholder="Azure Monitor Agent" className="w-full text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Cloud-init script</label>
                  <textarea value={form.advanced.cloudInit}
                    onChange={(e) => setForm({ ...form, advanced: { ...form.advanced, cloudInit: e.target.value } })}
                    rows={5} className="w-full font-mono text-xs" />
                </div>
              </div>
            )}

            {/* Tags */}
            {tab === 5 && (
              <TagsEditor tags={form.tags} onChange={(tags) => setForm({ ...form, tags })} />
            )}

            {/* Review */}
            {tab === 6 && (
              <div className="space-y-2 text-sm">
                <p className="text-gray-400 mb-3">Review the configuration before deploying:</p>
                {[
                  ['Name',        form.basics.name || '(empty)'],
                  ['Resource group', form.basics.resourceGroup],
                  ['Region',      form.basics.region],
                  ['Image',       form.basics.image],
                  ['Size',        form.basics.size],
                  ['Availability',form.basics.availability],
                  ['Disk type',   form.disks.osDiskType],
                  ['Encryption',  form.disks.encryption ? 'Enabled' : 'Disabled'],
                  ['VNet',        form.networking.virtualNetwork],
                  ['Subnet',      form.networking.subnet],
                  ['Monitoring',  form.management.monitoring ? 'Enabled' : 'Disabled'],
                  ['Backup',      form.management.backup ? 'Enabled' : 'Disabled'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-gray-700/40 py-1.5">
                    <span className="text-gray-400">{k}</span>
                    <span className="text-gray-200">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-between px-5 py-4 border-t border-gray-700">
            <button onClick={prev} disabled={tab === 0}
              className="px-4 py-2 text-sm text-gray-300 bg-gray-700 hover:bg-gray-600 rounded border border-gray-600 disabled:opacity-40">
              Previous
            </button>
            {tab < WIZARD_TABS.length - 1 ? (
              <button onClick={next} className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded">
                Next
              </button>
            ) : (
              <button onClick={handleDeploy} disabled={!form.basics.name.trim()}
                data-tour="vm-wizard-submit"
                className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-40">
                Review + create
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function VirtualMachinesPage() {
  const { state, updateVirtualMachineStatus, deleteVirtualMachine } = useAzurePortal()
  const navigate = useNavigate()
  const [showWizard, setShowWizard] = useState(false)
  const [toDelete, setToDelete]     = useState<string | null>(null)
  const [filter, setFilter]         = useState('')

  const vms = state.virtualMachines.filter((vm) =>
    vm.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Virtual machines"
        subtitle={`${state.virtualMachines.length} virtual machines`}
        onAdd={() => setShowWizard(true)}
        addLabel="Create"
        addTourId="vm-create-button"
      />

      <div className="px-6 py-3 border-b border-gray-700/40">
        <input value={filter} onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter VMs…" className="text-sm bg-gray-700/50 border-gray-600 rounded px-3 py-1.5 w-64" />
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-900">
            <tr className="border-b border-gray-700 text-left">
              {['Name','Status','Resource group','Location','Size','OS','Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vms.map((vm) => (
              <tr key={vm.id} className="border-b border-gray-700/40 hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-3">
                  <button onClick={() => void navigate(`/virtual-machines/${vm.id}`)}
                    className="text-blue-400 font-medium hover:underline text-left">{vm.name}</button>
                </td>
                <td className="px-4 py-3"><StatusBadge status={vm.status} /></td>
                <td className="px-4 py-3 text-gray-400">{vm.resourceGroup}</td>
                <td className="px-4 py-3 text-gray-400">{vm.location}</td>
                <td className="px-4 py-3 text-gray-400">{vm.vmSize}</td>
                <td className="px-4 py-3 text-gray-400">{vm.operatingSystem}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); updateVirtualMachineStatus(vm.id, 'Running') }}
                      disabled={vm.status === 'Running' || vm.status === 'Deploying'}
                      title="Start"
                      className="p-1.5 rounded bg-green-900/30 hover:bg-green-900/60 text-green-400 disabled:opacity-30">
                      <Play size={13} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); updateVirtualMachineStatus(vm.id, 'Stopped') }}
                      disabled={vm.status === 'Stopped' || vm.status === 'Deallocated'}
                      title="Stop"
                      className="p-1.5 rounded bg-yellow-900/30 hover:bg-yellow-900/60 text-yellow-400 disabled:opacity-30">
                      <Square size={13} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setToDelete(vm.id) }}
                      title="Delete"
                      className="p-1.5 rounded bg-red-900/30 hover:bg-red-900/60 text-red-400">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {vms.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">No virtual machines found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showWizard && <VmWizardModal onClose={() => setShowWizard(false)} />}
      {toDelete && (
        <ConfirmDialog
          title="Delete virtual machine"
          message={`Are you sure you want to delete "${state.virtualMachines.find((v) => v.id === toDelete)?.name}"? This action cannot be undone.`}
          onConfirm={() => { deleteVirtualMachine(toDelete); setToDelete(null) }}
          onClose={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
