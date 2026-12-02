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
  Modal,
  fmtDate,
} from './shared'

export default function DnsZoneDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite, addDnsRecord } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [showAddRecord, setShowAddRecord] = useState(false)
  const [recordForm, setRecordForm] = useState({
    name: '',
    recordType: 'A' as 'A' | 'CNAME' | 'TXT',
    value: '',
    ttl: 300,
  })

  const zone = state.dnsZones.find((candidate) => candidate.id === id)

  if (!zone) {
    return <div className="px-6 py-10 text-gray-400">DNS zone not found.</div>
  }

  const zoneId = zone.id
  const isFav = state.favoriteIds.includes(zone.id)

  function handleAddRecord() {
    if (!recordForm.name.trim()) {
      return
    }

    addDnsRecord(zoneId, {
      name: recordForm.name.trim(),
      recordType: recordForm.recordType,
      value: recordForm.value,
      ttl: recordForm.ttl,
    })
    setShowAddRecord(false)
    setRecordForm({ name: '', recordType: 'A', value: '', ttl: 300 })
  }

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={zone.name}
        type="DNS zone"
        location={zone.location}
        subscription={zone.subscription}
        resourceGroup={zone.resourceGroup}
        onAddFavorite={() => toggleFavorite(zone.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Record sets', 'Tags', 'IAM', 'Diagnostics']} active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid
            items={[
              { label: 'Zone domain', value: zone.domain },
              { label: 'Location', value: zone.location },
              { label: 'Record sets', value: zone.recordSets.length },
              { label: 'Created', value: fmtDate(zone.createdAt) },
              { label: 'Last updated', value: fmtDate(zone.updatedAt) },
            ]}
          />
        )}

        {tab === 'Record sets' && (
          <SectionCard title={`Record sets (${zone.recordSets.length})`}>
            <div className="flex justify-end mb-3">
              <button className="btn-primary text-sm" onClick={() => setShowAddRecord(true)}>+ Add record set</button>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr>{['Name','Type','Value','TTL'].map((heading) => (
                  <th key={heading} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{heading}</th>
                ))}</tr>
              </thead>
              <tbody>
                {zone.recordSets.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No record sets</td></tr>
                )}
                {zone.recordSets.map((record) => (
                  <tr key={record.id} className="border-t border-gray-700/30">
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-200">{record.name}</td>
                    <td className="px-4 py-2.5">
                      <span className="rounded bg-blue-900/30 px-2 py-0.5 text-xs text-blue-400">{record.recordType}</span>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-gray-300">{record.value}</td>
                    <td className="px-4 py-2.5 text-gray-400">{record.ttl}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={zone.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={zone.id} resourceName={zone.name} resourceType="DNS Zone" /></SectionCard>}
        {tab === 'Diagnostics' && <SectionCard><DiagnosticsSection resourceId={zone.id} /></SectionCard>}
      </div>

      {showAddRecord && <Modal onClose={() => setShowAddRecord(false)} title="Add record set" size="sm">
        <div className="space-y-4">
          <div><label>Name</label><input value={recordForm.name} onChange={(e) => setRecordForm({...recordForm, name: e.target.value})} /></div>
          <div><label>Type</label>
            <select value={recordForm.recordType} onChange={(e) => setRecordForm({...recordForm, recordType: e.target.value as 'A' | 'CNAME' | 'TXT'})}>
              {['A','CNAME','TXT'].map((type) => <option key={type}>{type}</option>)}
            </select>
          </div>
          <div><label>Value</label><input value={recordForm.value} onChange={(e) => setRecordForm({...recordForm, value: e.target.value})} /></div>
          <div><label>TTL (seconds)</label>
            <input type="number" value={recordForm.ttl} onChange={(e) => setRecordForm({...recordForm, ttl: Number(e.target.value)})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowAddRecord(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleAddRecord}>Add</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}