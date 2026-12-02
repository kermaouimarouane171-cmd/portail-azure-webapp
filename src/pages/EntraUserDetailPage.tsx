import { useParams } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { SectionCard, InfoGrid, fmtDate } from './shared'

export default function EntraUserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state } = useAzurePortal()

  const user = state.users.find((u) => u.id === id)
  if (!user) return <div className="px-6 py-10 text-gray-400">User not found.</div>

  const roles = state.roleAssignments.filter((r) => r.principalName === user.name || r.principalName === user.username)
  const groups = state.groups.filter((g) => user.groupMemberships.includes(g.name))

  return (
    <div className="px-6 py-5 space-y-5">
      <div className="flex items-center gap-4 pb-4 border-b border-gray-700/40">
        <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">{user.name}</h1>
          <p className="text-sm text-gray-400">{user.username}</p>
          <span className="mt-1 inline-block px-2 py-0.5 bg-blue-900/40 text-blue-400 rounded-full text-xs">{user.role}</span>
        </div>
      </div>

      <InfoGrid items={[
        { label: 'Display name', value: user.name },
        { label: 'Username',     value: user.username },
        { label: 'Role',         value: user.role },
        { label: 'User ID',      value: user.id },
        { label: 'Created',      value: fmtDate(user.createdAt) },
        { label: 'Groups',       value: groups.length },
      ]} />

      <SectionCard title="Assigned roles">
        {roles.length === 0
          ? <p className="text-sm text-gray-400">No direct role assignments.</p>
          : (
            <table className="w-full text-sm">
              <thead>
                <tr>{['Role','Scope','Resource'].map((h) => (
                  <th key={h} className="px-4 py-2 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id} className="border-t border-gray-700/30">
                    <td className="px-4 py-2 text-blue-400">{r.role}</td>
                    <td className="px-4 py-2 text-gray-300">{r.resourceType}</td>
                    <td className="px-4 py-2 text-gray-400">{r.resourceName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </SectionCard>

      <SectionCard title="Group memberships">
        {groups.length === 0
          ? <p className="text-sm text-gray-400">Not a member of any groups.</p>
          : (
            <div className="flex flex-wrap gap-2">
              {groups.map((g) => (
                <span key={g.id} className="px-3 py-1 bg-gray-700/40 rounded-full text-sm text-gray-200">{g.name}</span>
              ))}
            </div>
          )
        }
      </SectionCard>
    </div>
  )
}
