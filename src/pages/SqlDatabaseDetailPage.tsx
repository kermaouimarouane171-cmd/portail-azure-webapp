import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay, IAMSection, DiagnosticsSection, CopyButton, fmtDate } from './shared'

export default function SqlDatabaseDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [query, setQuery] = useState('SELECT TOP 10 * FROM sys.tables;')
  const [queryResult, setQueryResult] = useState('')

  const db = state.sqlDatabases.find((d) => d.id === id)
  if (!db) return <div className="px-6 py-10 text-gray-400">SQL database not found.</div>

  const isFav = state.favoriteIds.includes(db.id)

  function runQuery() {
    setQueryResult(`-- Simulated result for: ${query.trim()}\n-- No live connection in simulator.\n-- (0 rows returned)`)
  }

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={db.name}
        type="SQL database"
        location={db.location}
        subscription={db.subscription}
        resourceGroup={db.resourceGroup}
        onAddFavorite={() => toggleFavorite(db.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Query editor', 'Connection strings', 'Tags', 'IAM', 'Diagnostics']}
        active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'Server name',        value: db.serverName },
            { label: 'Admin login',        value: db.adminLogin },
            { label: 'Compute + storage',  value: db.computeStorage },
            { label: 'Backup redundancy',  value: db.backupRedundancy },
            { label: 'Created',            value: fmtDate(db.createdAt) },
            { label: 'Last updated',       value: fmtDate(db.updatedAt) },
          ]} />
        )}

        {tab === 'Query editor' && (
          <SectionCard title="Query editor (simulated)">
            <p className="text-xs text-gray-500 mb-2">Connected as: {db.adminLogin}</p>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              rows={5}
              className="w-full text-sm font-mono bg-gray-900 border-gray-600 rounded p-3"
            />
            <div className="flex justify-end mt-2 mb-4">
              <button onClick={runQuery} className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded">
                ▶ Run
              </button>
            </div>
            {queryResult && (
              <pre className="bg-gray-900 rounded p-3 text-xs text-green-300 whitespace-pre-wrap">{queryResult}</pre>
            )}
          </SectionCard>
        )}

        {tab === 'Connection strings' && (
          <SectionCard>
            <p className="text-xs text-gray-400 mb-2">ADO.NET connection string</p>
            <div className="flex items-start gap-2">
              <code className="flex-1 text-xs bg-gray-900 rounded p-3 text-green-300 break-all">{db.connectionString}</code>
              <CopyButton value={db.connectionString} />
            </div>
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={db.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={db.id} resourceName={db.name} resourceType="SQL Database" /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={db.id} /></SectionCard>}
      </div>
    </div>
  )
}
