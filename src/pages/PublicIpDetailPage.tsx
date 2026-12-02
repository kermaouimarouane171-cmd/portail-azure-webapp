import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  DetailHeader,
  TabBar,
  SectionCard,
  InfoGrid,
  TagsDisplay,
  IAMSection,
  DiagnosticsSection,
  fmtDate,
} from './shared'

export default function PublicIpDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite } = useAzurePortal()
  const navigate = useNavigate()
  const [tab, setTab] = useState('Overview')

  const publicIp = state.publicIps.find((address) => address.id === id)

  if (!publicIp) {
    return <div className="px-6 py-10 text-gray-400">Public IP address not found.</div>
  }

  const linkedVm = publicIp.linkedVmId
    ? state.virtualMachines.find((machine) => machine.id === publicIp.linkedVmId)
    : undefined
  const isFav = state.favoriteIds.includes(publicIp.id)

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={publicIp.name}
        type="Public IP address"
        location={publicIp.location}
        subscription={publicIp.subscription}
        resourceGroup={publicIp.resourceGroup}
        onAddFavorite={() => toggleFavorite(publicIp.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Configuration', 'Tags', 'IAM', 'Diagnostics']} active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid
            items={[
              { label: 'IP address', value: publicIp.ipAddress },
              { label: 'Assignment', value: publicIp.assignment },
              { label: 'SKU', value: publicIp.sku },
              { label: 'Linked resource', value: linkedVm ? linkedVm.name : 'Not assigned' },
              { label: 'Created', value: fmtDate(publicIp.createdAt) },
              { label: 'Last updated', value: fmtDate(publicIp.updatedAt) },
            ]}
          />
        )}

        {tab === 'Configuration' && (
          <SectionCard title="Endpoint configuration">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Allocation method</p>
                <p className="text-sm text-gray-200">{publicIp.assignment}</p>
              </div>
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">SKU</p>
                <p className="text-sm text-gray-200">{publicIp.sku}</p>
              </div>
            </div>

            {linkedVm && (
              <div className="mt-4 rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Associated virtual machine</p>
                <button
                  type="button"
                  onClick={() => void navigate(`/virtual-machines/${linkedVm.id}`)}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  {linkedVm.name}
                </button>
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={publicIp.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={publicIp.id} resourceName={publicIp.name} resourceType="Public IP Address" /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={publicIp.id} /></SectionCard>}
      </div>
    </div>
  )
}