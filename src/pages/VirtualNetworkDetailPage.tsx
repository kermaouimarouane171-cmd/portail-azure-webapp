import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay, IAMSection, DiagnosticsSection, fmtDate } from './shared'

export default function VirtualNetworkDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite } = useAzurePortal()
  const [tab, setTab] = useState('Overview')

  const vnet = state.virtualNetworks.find((v) => v.id === id)
  if (!vnet) return <div className="px-6 py-10 text-gray-400">Virtual network not found.</div>

  const isFav = state.favoriteIds.includes(vnet.id)

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={vnet.name}
        type="Virtual network"
        location={vnet.location}
        subscription={vnet.subscription}
        resourceGroup={vnet.resourceGroup}
        onAddFavorite={() => toggleFavorite(vnet.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Subnets', 'Peerings', 'Connected devices', 'Tags', 'IAM', 'Diagnostics']}
        active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'Address space',  value: vnet.addressSpace },
            { label: 'Subnets',        value: vnet.subnets.length },
            { label: 'Peerings',       value: vnet.peerings.length },
            { label: 'Connected devices', value: vnet.connectedDevices.length },
            { label: 'Created',        value: fmtDate(vnet.createdAt) },
            { label: 'Last updated',   value: fmtDate(vnet.updatedAt) },
          ]} />
        )}

        {tab === 'Subnets' && (
          <SectionCard title={`Subnets (${vnet.subnets.length})`}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-700 text-xs text-gray-400 uppercase">
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Address range</th>
                </tr>
              </thead>
              <tbody>
                {vnet.subnets.map((s) => (
                  <tr key={s.id} className="border-b border-gray-700/40">
                    <td className="py-2 text-gray-200">{s.name}</td>
                    <td className="py-2 text-gray-400 font-mono text-xs">{s.addressRange}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        )}

        {tab === 'Peerings' && (
          <SectionCard title="Peerings">
            {vnet.peerings.length === 0 ? (
              <p className="text-gray-500 text-sm">No peerings configured</p>
            ) : (
              <ul className="space-y-2">
                {vnet.peerings.map((p) => (
                  <li key={p} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-sm text-gray-200">{p}</span>
                    <span className="ml-auto text-xs text-green-400">Connected</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )}

        {tab === 'Connected devices' && (
          <SectionCard title="Connected devices">
            {vnet.connectedDevices.length === 0 ? (
              <p className="text-gray-500 text-sm">No connected devices</p>
            ) : (
              <ul className="space-y-2">
                {vnet.connectedDevices.map((d) => (
                  <li key={d} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm text-gray-200">{d}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={vnet.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={vnet.id} resourceName={vnet.name} resourceType="Virtual Network" /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={vnet.id} /></SectionCard>}
      </div>
    </div>
  )
}
