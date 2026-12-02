import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  DetailHeader,
  TabBar,
  SectionCard,
  InfoGrid,
  TagsDisplay,
  IAMSection,
  DiagnosticsSection,
  CopyButton,
  fmtDate,
} from './shared'

export default function OpenSourceDbDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite } = useAzurePortal()
  const [tab, setTab] = useState('Overview')

  const database = state.openSourceDatabases.find((candidate) => candidate.id === id)

  if (!database) {
    return <div className="px-6 py-10 text-gray-400">Open-source database not found.</div>
  }

  const isFav = state.favoriteIds.includes(database.id)

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={database.name}
        type={database.engine}
        location={database.location}
        subscription={database.subscription}
        resourceGroup={database.resourceGroup}
        onAddFavorite={() => toggleFavorite(database.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Connection strings', 'Configuration', 'Tags', 'IAM', 'Diagnostics']} active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid
            items={[
              { label: 'Engine', value: database.engine },
              { label: 'Compute tier', value: database.computeTier },
              { label: 'Backup retention', value: `${database.backupRetention} days` },
              { label: 'High availability', value: database.highAvailability ? 'Enabled' : 'Disabled' },
              { label: 'Created', value: fmtDate(database.createdAt) },
              { label: 'Last updated', value: fmtDate(database.updatedAt) },
            ]}
          />
        )}

        {tab === 'Connection strings' && (
          <SectionCard title="Default connection string">
            <div className="flex items-start gap-2">
              <code className="flex-1 break-all rounded bg-gray-900 p-3 text-xs text-green-300">{database.connectionString}</code>
              <CopyButton value={database.connectionString} />
            </div>
          </SectionCard>
        )}

        {tab === 'Configuration' && (
          <SectionCard title="Server configuration">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Engine</p>
                <p className="text-sm text-gray-200">{database.engine}</p>
              </div>
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Compute tier</p>
                <p className="text-sm text-gray-200">{database.computeTier}</p>
              </div>
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Backup retention</p>
                <p className="text-sm text-gray-200">{database.backupRetention} days</p>
              </div>
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">High availability</p>
                <p className="text-sm text-gray-200">{database.highAvailability ? 'Enabled' : 'Disabled'}</p>
              </div>
            </div>
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={database.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={database.id} resourceName={database.name} resourceType={database.engine} /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={database.id} /></SectionCard>}
      </div>
    </div>
  )
}