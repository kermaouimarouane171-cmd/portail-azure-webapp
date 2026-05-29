import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Plus, Upload } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import {
  DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay,
  IAMSection, DiagnosticsSection, Modal, fmtDate,
} from './shared'

export default function StorageAccountDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite, addStorageContainer, uploadBlob } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [showAddContainer, setShowAddContainer] = useState(false)
  const [newContainerName, setNewContainerName] = useState('')
  const [selectedContainer, setSelectedContainer] = useState<string | null>(null)
  const [uploadName, setUploadName] = useState('')

  const account = state.storageAccounts.find((a) => a.id === id)
  if (!account) return <div className="px-6 py-10 text-gray-400">Storage account not found.</div>

  const isFav = state.favoriteIds.includes(account.id)
  const tabs  = ['Overview', 'Containers', 'File shares', 'Queues', 'Tables', 'Tags', 'IAM', 'Diagnostics']
  const container = account.containers.find((c) => c.id === selectedContainer)

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={account.name}
        type="Storage account"
        location={account.location}
        subscription={account.subscription}
        resourceGroup={account.resourceGroup}
        onAddFavorite={() => toggleFavorite(account.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={tabs} active={tab} onChange={(t) => { setTab(t); setSelectedContainer(null) }} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'Performance',  value: account.performance },
            { label: 'Redundancy',   value: account.redundancy },
            { label: 'Containers',   value: account.containers.length },
            { label: 'File shares',  value: account.fileShares.length },
            { label: 'Queues',       value: account.queues.length },
            { label: 'Tables',       value: account.tables.length },
            { label: 'Created',      value: fmtDate(account.createdAt) },
            { label: 'Last updated', value: fmtDate(account.updatedAt) },
          ]} />
        )}

        {tab === 'Containers' && (
          <>
            {selectedContainer && container ? (
              <SectionCard title={`Container: ${container.name}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-400">
                    Access: <span className="text-gray-200">{container.accessLevel}</span>
                    &nbsp;·&nbsp; Files: <span className="text-gray-200">{container.fileCount}</span>
                    {container.lastUpload && <>&nbsp;·&nbsp; Last upload: <span className="text-gray-200">{fmtDate(container.lastUpload)}</span></>}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedContainer(null)}
                      className="text-xs text-gray-400 hover:text-white border border-gray-600 rounded px-3 py-1">
                      ← Back
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 mb-4">
                  <input value={uploadName} onChange={(e) => setUploadName(e.target.value)}
                    placeholder="file-name.txt" className="text-sm flex-1" />
                  <button
                    onClick={() => { if (uploadName.trim()) { uploadBlob(account.id, container.id, uploadName.trim()); setUploadName('') } }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm">
                    <Upload size={14} /> Upload
                  </button>
                </div>
                <p className="text-gray-500 text-sm">{container.fileCount} object(s) in container</p>
              </SectionCard>
            ) : (
              <SectionCard title={`Containers (${account.containers.length})`}>
                <div className="flex justify-end mb-3">
                  <button onClick={() => setShowAddContainer(true)}
                    className="flex items-center gap-2 text-sm text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded">
                    <Plus size={14} /> New container
                  </button>
                </div>
                {account.containers.length === 0 ? (
                  <p className="text-gray-500 text-sm">No containers</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left border-b border-gray-700 text-xs text-gray-400 uppercase">
                        <th className="pb-2">Name</th>
                        <th className="pb-2">Access level</th>
                        <th className="pb-2">Files</th>
                        <th className="pb-2">Last upload</th>
                      </tr>
                    </thead>
                    <tbody>
                      {account.containers.map((c) => (
                        <tr key={c.id} onClick={() => setSelectedContainer(c.id)}
                          className="border-b border-gray-700/40 hover:bg-gray-700/30 cursor-pointer transition-colors">
                          <td className="py-2 text-blue-400">{c.name}</td>
                          <td className="py-2 text-gray-400">{c.accessLevel}</td>
                          <td className="py-2 text-gray-400">{c.fileCount}</td>
                          <td className="py-2 text-gray-400">{c.lastUpload ? fmtDate(c.lastUpload) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </SectionCard>
            )}
          </>
        )}

        {tab === 'File shares' && (
          <SectionCard title="File shares">
            {account.fileShares.length === 0 ? (
              <p className="text-gray-500 text-sm">No file shares</p>
            ) : (
              <ul className="space-y-2">
                {account.fileShares.map((fs) => (
                  <li key={fs} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-sm text-gray-200">{fs}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )}

        {tab === 'Queues' && (
          <SectionCard title="Queues">
            {account.queues.map((q) => (
              <div key={q} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <span className="text-sm text-gray-200">{q}</span>
              </div>
            ))}
          </SectionCard>
        )}

        {tab === 'Tables' && (
          <SectionCard title="Tables">
            {account.tables.map((t) => (
              <div key={t} className="flex items-center gap-3 bg-gray-700/30 rounded px-4 py-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-sm text-gray-200">{t}</span>
              </div>
            ))}
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={account.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={account.id} resourceName={account.name} resourceType="Storage Account" /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={account.id} /></SectionCard>}
      </div>

      {showAddContainer && (
        <Modal title="New container" onClose={() => setShowAddContainer(false)} size="sm">
          <div className="px-5 py-4 space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Name</label>
              <input value={newContainerName} onChange={(e) => setNewContainerName(e.target.value)}
                placeholder="my-container" className="w-full text-sm" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowAddContainer(false)} className="px-4 py-2 text-sm text-gray-300 bg-gray-700 hover:bg-gray-600 rounded border border-gray-600">Cancel</button>
              <button onClick={() => { if (newContainerName.trim()) { addStorageContainer(account.id, newContainerName.trim()); setNewContainerName(''); setShowAddContainer(false) } }}
                className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded">Create</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
