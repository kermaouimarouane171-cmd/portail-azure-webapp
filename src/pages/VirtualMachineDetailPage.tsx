import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Square, RotateCcw, Trash2 } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay,
  IAMSection, DiagnosticsSection, ConfirmDialog, StatusBadge, fmtDate, ActionButton,
} from './shared'

export default function VirtualMachineDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite, updateVirtualMachineStatus, restartVirtualMachine, deleteVirtualMachine } = useAzurePortal()
  const [tab, setTab]           = useState('Overview')
  const [confirmDel, setConfirmDel] = useState(false)

  const vm = state.virtualMachines.find((v) => v.id === id)
  if (!vm) return <div className="px-6 py-10 text-gray-400">Virtual machine not found.</div>

  const isFav = state.favoriteIds.includes(vm.id)
  const tabs  = ['Overview', 'Networking', 'Extensions', 'Tags', 'IAM', 'Diagnostics']

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={vm.name}
        type="Virtual machine"
        status={vm.status}
        location={vm.location}
        subscription={vm.subscription}
        resourceGroup={vm.resourceGroup}
        onAddFavorite={() => toggleFavorite(vm.id)}
        isFavorite={isFav}
        actions={
          <div className="flex gap-2">
            <ActionButton icon={Play}     label="Start"   onClick={() => updateVirtualMachineStatus(vm.id, 'Running')}    disabled={vm.status === 'Running'   || vm.status === 'Deploying'} tourId="vm-action-start" />
            <ActionButton icon={Square}   label="Stop"    onClick={() => updateVirtualMachineStatus(vm.id, 'Stopped')}    disabled={vm.status === 'Stopped'   || vm.status === 'Deallocated'} tourId="vm-action-stop" />
            <ActionButton icon={RotateCcw}label="Restart" onClick={() => restartVirtualMachine(vm.id)} disabled={vm.status !== 'Running'} />
            <ActionButton icon={Trash2}   label="Delete"  onClick={() => setConfirmDel(true)} variant="danger" />
          </div>
        }
      />

      <TabBar tabs={tabs} active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <>
            <InfoGrid items={[
              { label: 'Status',         value: <StatusBadge status={vm.status} /> },
              { label: 'VM size',        value: vm.vmSize },
              { label: 'OS',             value: vm.operatingSystem },
              { label: 'Image',          value: vm.image },
              { label: 'Availability',   value: vm.availability },
              { label: 'Disk type',      value: vm.diskType },
              { label: 'Encryption',     value: vm.encryption ? 'Enabled' : 'Disabled' },
              { label: 'Public IP',      value: vm.publicIp === 'None' ? 'Not assigned' : vm.publicIp },
              { label: 'Private IP',     value: vm.privateIp },
              { label: 'DNS name',       value: vm.dnsName },
              { label: 'VNet / Subnet',  value: `${vm.virtualNetwork} / ${vm.subnet}` },
              { label: 'Security group', value: vm.securityGroup },
              { label: 'Monitoring',     value: vm.monitoring ? 'Enabled' : 'Disabled' },
              { label: 'Backup',         value: vm.backup ? 'Enabled' : 'Disabled' },
              { label: 'Auto-shutdown',  value: vm.autoShutdown ? 'Enabled' : 'Disabled' },
              { label: 'Created',        value: fmtDate(vm.createdAt) },
              { label: 'Last updated',   value: fmtDate(vm.updatedAt) },
            ]} />
          </>
        )}

        {tab === 'Networking' && (
          <SectionCard title="Network configuration">
            <InfoGrid items={[
              { label: 'Virtual network', value: vm.virtualNetwork },
              { label: 'Subnet',          value: vm.subnet },
              { label: 'Public IP name',  value: vm.publicIpName },
              { label: 'Public IP',       value: vm.publicIp },
              { label: 'Private IP',      value: vm.privateIp },
              { label: 'DNS name',        value: vm.dnsName },
              { label: 'Security group',  value: vm.securityGroup },
            ]} />
          </SectionCard>
        )}

        {tab === 'Extensions' && (
          <SectionCard title="Installed extensions">
            {vm.extensions.length === 0 ? (
              <p className="text-gray-500 text-sm">No extensions installed</p>
            ) : (
              <ul className="space-y-2">
                {vm.extensions.map((ext, i) => (
                  <li key={i} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm text-gray-200">{ext}</span>
                    <span className="ml-auto text-xs text-gray-500">Installed</span>
                  </li>
                ))}
              </ul>
            )}
            {vm.cloudInit && (
              <div className="mt-4">
                <p className="text-xs text-gray-400 mb-2">Cloud-init script</p>
                <pre className="bg-gray-900 rounded p-3 text-xs text-green-300 overflow-x-auto whitespace-pre-wrap">{vm.cloudInit}</pre>
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'Tags' && (
          <SectionCard title="Tags">
            <TagsDisplay tags={vm.tags} />
          </SectionCard>
        )}

        {tab === 'IAM' && (
          <SectionCard>
            <IAMSection resourceId={vm.id} resourceName={vm.name} resourceType="Virtual Machine" />
          </SectionCard>
        )}

        {tab === 'Diagnostics' && (
          <SectionCard>
            <DiagnosticsSection resourceId={vm.id} />
          </SectionCard>
        )}
      </div>

      {confirmDel && (
        <ConfirmDialog
          title="Delete virtual machine"
          message={`Delete "${vm.name}"? All associated resources may also be affected.`}
          onConfirm={deleteVirtualMachine.bind(null, vm.id)}
          onClose={() => setConfirmDel(false)}
        />
      )}
    </div>
  )
}
