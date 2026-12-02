import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay, IAMSection, DiagnosticsSection, fmtDate } from './shared'

export default function AppServiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite } = useAzurePortal()
  const [tab, setTab] = useState('Overview')

  const app = state.appServices.find((a) => a.id === id)
  if (!app) return <div className="px-6 py-10 text-gray-400">App Service not found.</div>

  const isFav = state.favoriteIds.includes(app.id)

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={app.name}
        type="App Service"
        location={app.location}
        subscription={app.subscription}
        resourceGroup={app.resourceGroup}
        status={app.status}
        onAddFavorite={() => toggleFavorite(app.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Deployment center', 'Configuration', 'Tags', 'IAM', 'Diagnostics']}
        active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'Runtime',       value: app.runtime },
            { label: 'Publish',       value: app.publish },
            { label: 'App Service Plan', value: app.appServicePlan },
            { label: 'Default domain', value: app.url },
            { label: 'Deployment source', value: app.deploymentSource },
            { label: 'Created',       value: fmtDate(app.createdAt) },
            { label: 'Last updated',  value: fmtDate(app.updatedAt) },
          ]} />
        )}

        {tab === 'Deployment center' && (
          <SectionCard title="Deployments">
            {app.deployments && app.deployments.length > 0 ? (
              <table className="w-full text-sm">
                <thead>
                  <tr>{['#','Status','Commit','Author','Time'].map((h) => (
                    <th key={h} className="px-3 py-2 text-left text-xs text-gray-400 font-semibold">{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {app.deployments.map((d, i) => (
                    <tr key={i} className="border-t border-gray-700/30">
                      <td className="px-3 py-2">{i + 1}</td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${d.status === 'Succeeded' ? 'bg-green-900/40 text-green-400' : d.status === 'Running' ? 'bg-blue-900/40 text-blue-400' : 'bg-red-900/40 text-red-400'}`}>
                          {d.status}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-blue-400">{d.source}</td>
                      <td className="px-3 py-2">{d.environment}</td>
                      <td className="px-3 py-2 text-gray-400">{fmtDate(d.startedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-gray-400 text-sm">No deployments recorded.</p>
            )}
          </SectionCard>
        )}

        {tab === 'Configuration' && (
          <SectionCard title="Application settings">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Runtime stack</p>
                <p className="text-sm text-gray-200">{app.runtime}</p>
              </div>
              <div className="rounded border border-gray-700/40 bg-gray-900/40 p-4">
                <p className="text-xs text-gray-500 mb-1">Deployment mode</p>
                <p className="text-sm text-gray-200">{app.publish}</p>
              </div>
            </div>
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={app.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={app.id} resourceName={app.name} resourceType="App Service" /></SectionCard>}
        {tab === 'Diagnostics' && <DiagnosticsSection resourceId={app.id} />}
      </div>
    </div>
  )
}
