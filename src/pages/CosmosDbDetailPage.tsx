import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay, IAMSection, CopyButton, fmtDate } from './shared'

export default function CosmosDbDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite, addCosmosExplorerNode } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [newDb, setNewDb] = useState('')
  const [newContainer, setNewContainer] = useState('')

  const account = state.cosmosAccounts.find((a) => a.id === id)
  if (!account) return <div className="px-6 py-10 text-gray-400">Cosmos DB account not found.</div>

  const isFav = state.favoriteIds.includes(account.id)
  const accountId = account.id

  function handleAddNode() {
    if (!newDb.trim() || !newContainer.trim()) return
    addCosmosExplorerNode(accountId, newDb.trim(), newContainer.trim())
    setNewDb(''); setNewContainer('')
  }

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={account.name}
        type="Cosmos DB account"
        location={account.location}
        subscription={account.subscription}
        resourceGroup={account.resourceGroup}
        onAddFavorite={() => toggleFavorite(account.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Data Explorer', 'Connection strings', 'Tags', 'IAM']}
        active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'API',             value: account.api },
            { label: 'Capacity mode',   value: account.capacityMode },
            { label: 'Endpoint',        value: account.endpoint },
            { label: 'Databases',       value: account.explorer.length },
            { label: 'Created',         value: fmtDate(account.createdAt) },
            { label: 'Last updated',    value: fmtDate(account.updatedAt) },
          ]} />
        )}

        {tab === 'Data Explorer' && (
          <div className="flex gap-4">
            {/* Tree */}
            <div className="w-56 bg-gray-800/40 border border-gray-700/40 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Databases</p>
              {account.explorer.map((db) => (
                <div key={db.id} className="mb-2">
                  <p className="text-sm font-medium text-blue-300">{db.name}</p>
                  {db.containers.map((c) => (
                    <p key={c} className="text-xs text-gray-400 ml-4 py-0.5">📁 {c}</p>
                  ))}
                </div>
              ))}
              <div className="mt-3 border-t border-gray-700 pt-3 space-y-2">
                <input value={newDb} onChange={(e) => setNewDb(e.target.value)}
                  placeholder="Database name" className="w-full text-xs" />
                <input value={newContainer} onChange={(e) => setNewContainer(e.target.value)}
                  placeholder="Container name" className="w-full text-xs" />
                <button onClick={handleAddNode}
                  className="w-full flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded py-1.5">
                  <Plus size={11} /> Add
                </button>
              </div>
            </div>

            {/* Sample document */}
            <div className="flex-1 bg-gray-800/40 border border-gray-700/40 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-2 font-semibold">Sample document</p>
              <pre className="text-xs text-green-300 font-mono overflow-auto whitespace-pre-wrap">{account.sampleDocument}</pre>
            </div>
          </div>
        )}

        {tab === 'Connection strings' && (
          <SectionCard title="Primary connection string">
            <div className="flex items-start gap-2">
              <code className="flex-1 text-xs bg-gray-900 rounded p-3 text-green-300 break-all">{account.connectionString}</code>
              <CopyButton value={account.connectionString} />
            </div>
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={account.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={account.id} resourceName={account.name} resourceType="Cosmos DB Account" /></SectionCard>}
      </div>
    </div>
  )
}
