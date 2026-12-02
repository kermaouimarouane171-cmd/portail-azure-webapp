import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, TabBar, SectionCard, Modal, fmtDate } from './shared'

export default function EntraIdPage() {
  const navigate = useNavigate()
  const { state, createUser, createGroup } = useAzurePortal()
  const [tab, setTab] = useState('Users')
  const [filterUser, setFilterUser] = useState('')
  const [filterGroup, setFilterGroup] = useState('')
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [showCreateGroup, setShowCreateGroup] = useState(false)

  const [userForm, setUserForm] = useState({ name: '', username: '', role: 'Reader' })
  const [groupForm, setGroupForm] = useState({ name: '', description: '' })

  function handleCreateUser() {
    if (!userForm.name.trim() || !userForm.username.trim()) return
    createUser({ name: userForm.name.trim(), username: userForm.username.trim(), role: userForm.role })
    setShowCreateUser(false)
    setUserForm({ name: '', username: '', role: 'Reader' })
  }

  function handleCreateGroup() {
    if (!groupForm.name.trim()) return
    createGroup({ name: groupForm.name.trim(), description: groupForm.description })
    setShowCreateGroup(false)
    setGroupForm({ name: '', description: '' })
  }

  const filteredUsers = state.users.filter((u) => u.name.toLowerCase().includes(filterUser.toLowerCase()))
  const filteredGroups = state.groups.filter((g) => g.name.toLowerCase().includes(filterGroup.toLowerCase()))

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader title="Microsoft Entra ID" subtitle="Users, groups, and application registrations" />

      <TabBar tabs={['Users', 'Groups', 'App registrations']} active={tab} onChange={setTab} />

      {tab === 'Users' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input value={filterUser} onChange={(e) => setFilterUser(e.target.value)}
              placeholder="Filter by name…" className="w-full max-w-sm" />
            <button className="btn-primary whitespace-nowrap" onClick={() => setShowCreateUser(true)}>+ New user</button>
          </div>
          <div className="border border-gray-700/40 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-800/60">
                <tr>{['Display name','Username','Role','Created'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No users found</td></tr>
                )}
                {filteredUsers.map((user) => (
                  <tr key={user.id} onClick={() => void navigate(`/entra-id/users/${user.id}`)}
                    className="border-t border-gray-700/30 hover:bg-gray-700/20 cursor-pointer">
                    <td className="px-4 py-2.5 text-blue-400 font-medium">{user.name}</td>
                    <td className="px-4 py-2.5 text-gray-300">{user.username}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 bg-blue-900/30 text-blue-400 rounded-full text-xs">{user.role}</span>
                    </td>
                    <td className="px-4 py-2.5 text-gray-400">{fmtDate(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'Groups' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <input value={filterGroup} onChange={(e) => setFilterGroup(e.target.value)}
              placeholder="Filter by name…" className="w-full max-w-sm" />
            <button className="btn-primary whitespace-nowrap" onClick={() => setShowCreateGroup(true)}>+ New group</button>
          </div>
          <div className="border border-gray-700/40 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-800/60">
                <tr>{['Name','Description','Members','Created'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {filteredGroups.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No groups found</td></tr>
                )}
                {filteredGroups.map((grp) => (
                  <tr key={grp.id} className="border-t border-gray-700/30 hover:bg-gray-700/20">
                    <td className="px-4 py-2.5 text-blue-400 font-medium">{grp.name}</td>
                    <td className="px-4 py-2.5 text-gray-400">{grp.description ?? '—'}</td>
                    <td className="px-4 py-2.5">{grp.memberCount}</td>
                    <td className="px-4 py-2.5 text-gray-400">{fmtDate(grp.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'App registrations' && (
        <SectionCard title="App registrations">
          <table className="w-full text-sm">
            <thead>
              <tr>{['Display name','Application ID','Created'].map((h) => (
                <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {state.appRegistrations?.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">No app registrations</td></tr>
              )}
              {state.appRegistrations?.map((app) => (
                <tr key={app.id} className="border-t border-gray-700/30">
                  <td className="px-4 py-2.5 text-blue-400">{app.name}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-400">{app.clientId}</td>
                  <td className="px-4 py-2.5 text-gray-400">{fmtDate(app.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>
      )}

      {/* Create User Modal */}
      {showCreateUser && <Modal onClose={() => setShowCreateUser(false)} title="New user" size="sm">
        <div className="space-y-4">
          <div><label>Display name</label><input value={userForm.name} onChange={(e) => setUserForm({...userForm, name: e.target.value})} /></div>
          <div><label>Username (email)</label><input value={userForm.username} onChange={(e) => setUserForm({...userForm, username: e.target.value})} /></div>
          <div><label>Role</label>
            <select value={userForm.role} onChange={(e) => setUserForm({...userForm, role: e.target.value})}>
              {['Owner','Contributor','Reader','User Access Administrator'].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowCreateUser(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleCreateUser}>Create</button>
          </div>
        </div>
      </Modal>}

      {/* Create Group Modal */}
      {showCreateGroup && <Modal onClose={() => setShowCreateGroup(false)} title="New group" size="sm">
        <div className="space-y-4">
          <div><label>Group name</label><input value={groupForm.name} onChange={(e) => setGroupForm({...groupForm, name: e.target.value})} /></div>
          <div><label>Description</label><input value={groupForm.description} onChange={(e) => setGroupForm({...groupForm, description: e.target.value})} /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowCreateGroup(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleCreateGroup}>Create</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}
