import { useParams, useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, SectionCard, StatusBadge, TagsDisplay, IAMSection, DiagnosticsSection, fmtDate } from './shared'

export default function ResourceGroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, allResources, toggleFavorite } = useAzurePortal()
  const navigate = useNavigate()

  const group = state.resourceGroups.find((g) => g.id === id)
  if (!group) return <div className="px-6 py-10 text-gray-400">Resource group not found.</div>

  const isFav = state.favoriteIds.includes(group.id)

  // Resources belonging to this group
  const resources = allResources.filter((r) => r.resourceGroup === group.name)

  return (
    <div>
      <DetailHeader
        name={group.name}
        type="Resource group"
        status={group.status}
        location={group.location}
        subscription={group.subscription}
        onAddFavorite={() => toggleFavorite(group.id)}
        isFavorite={isFav}
      />

      <div className="px-6 py-5 space-y-5">
        {/* Overview */}
        <SectionCard title="Overview">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-500 text-xs">Created</p>
              <p className="text-gray-200">{fmtDate(group.createdAt)}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">Last updated</p>
              <p className="text-gray-200">{fmtDate(group.updatedAt)}</p>
            </div>
            <div>
              <p className="text-gray-500 text-xs">Resource count</p>
              <p className="text-gray-200">{resources.length}</p>
            </div>
          </div>
        </SectionCard>

        {/* Tags */}
        <SectionCard title="Tags">
          <TagsDisplay tags={group.tags} />
        </SectionCard>

        {/* Resources */}
        <SectionCard title={`Resources (${resources.length})`}>
          {resources.length === 0 ? (
            <p className="text-gray-500 text-sm">No resources in this group</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-700">
                  <th className="pb-2 text-xs text-gray-400 font-semibold uppercase">Name</th>
                  <th className="pb-2 text-xs text-gray-400 font-semibold uppercase">Type</th>
                  <th className="pb-2 text-xs text-gray-400 font-semibold uppercase">Location</th>
                  <th className="pb-2 text-xs text-gray-400 font-semibold uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((r) => (
                  <tr key={r.id} onClick={() => void navigate(r.route)}
                    className="border-b border-gray-700/40 hover:bg-gray-700/30 cursor-pointer transition-colors">
                    <td className="py-2 text-blue-400">{r.name}</td>
                    <td className="py-2 text-gray-400">{r.type}</td>
                    <td className="py-2 text-gray-400">{r.location}</td>
                    <td className="py-2"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </SectionCard>

        {/* IAM */}
        <SectionCard title="Access control (IAM)">
          <IAMSection resourceId={group.id} resourceName={group.name} resourceType="Resource Group" />
        </SectionCard>

        {/* Diagnostics */}
        <SectionCard title="Diagnostic settings">
          <DiagnosticsSection resourceId={group.id} />
        </SectionCard>
      </div>
    </div>
  )
}
