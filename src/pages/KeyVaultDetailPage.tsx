import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import { DetailHeader, TabBar, SectionCard, InfoGrid, TagsDisplay, IAMSection, DiagnosticsSection, Modal, fmtDate } from './shared'

export default function KeyVaultDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { state, toggleFavorite, addSecret } = useAzurePortal()
  const [tab, setTab] = useState('Overview')
  const [revealedSecrets, setRevealedSecrets] = useState<Set<string>>(() => new Set())
  const [showAddSecret, setShowAddSecret] = useState(false)
  const [secretForm, setSecretForm] = useState({ name: '', value: '' })

  const vault = state.keyVaults.find((v) => v.id === id)
  if (!vault) return <div className="px-6 py-10 text-gray-400">Key vault not found.</div>

  const isFav = state.favoriteIds.includes(vault.id)
  const vaultId = vault.id

  function toggleReveal(secretId: string) {
    const next = new Set(revealedSecrets)
    if (next.has(secretId)) {
      next.delete(secretId)
    } else {
      next.add(secretId)
    }
    setRevealedSecrets(next)
  }

  function handleAddSecret() {
    if (!secretForm.name.trim() || !secretForm.value.trim()) return
    addSecret(vaultId, { name: secretForm.name.trim(), value: secretForm.value.trim() })
    setShowAddSecret(false)
    setSecretForm({ name: '', value: '' })
  }

  return (
    <div className="flex flex-col h-full">
      <DetailHeader
        name={vault.name}
        type="Key vault"
        location={vault.location}
        subscription={vault.subscription}
        resourceGroup={vault.resourceGroup}
        onAddFavorite={() => toggleFavorite(vault.id)}
        isFavorite={isFav}
      />

      <TabBar tabs={['Overview', 'Secrets', 'Keys', 'Certificates', 'Access policies', 'Tags', 'IAM', 'Diagnostics']}
        active={tab} onChange={setTab} />

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        {tab === 'Overview' && (
          <InfoGrid items={[
            { label: 'Pricing tier',       value: vault.pricingTier },
            { label: 'Vault URI',          value: `https://${vault.name}.vault.azure.net/` },
            { label: 'Secrets',            value: vault.secrets.length },
            { label: 'Keys',               value: vault.keys.length },
            { label: 'Certificates',       value: vault.certificates.length },
            { label: 'Access policies',    value: vault.accessPolicies.length },
            { label: 'Created',            value: fmtDate(vault.createdAt) },
          ]} />
        )}

        {tab === 'Secrets' && (
          <SectionCard title="Secrets">
            <div className="flex justify-end mb-3">
              <button className="btn-primary text-sm" onClick={() => setShowAddSecret(true)}>+ Generate/Import</button>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr>{['Name','Value','Created'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {vault.secrets.length === 0 && (
                  <tr><td colSpan={3} className="px-4 py-8 text-center text-gray-500">No secrets</td></tr>
                )}
                {vault.secrets.map((s) => (
                  <tr key={s.id} className="border-t border-gray-700/30">
                    <td className="px-4 py-2.5 text-blue-400 font-medium">{s.name}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span>{revealedSecrets.has(s.id) ? s.value : '••••••••••••'}</span>
                        <button onClick={() => toggleReveal(s.id)} className="text-gray-400 hover:text-white">
                          {revealedSecrets.has(s.id) ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-gray-400">{fmtDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        )}

        {tab === 'Keys' && (
          <SectionCard title="Keys">
            <table className="w-full text-sm">
              <thead>
                <tr>{['Name','Key type','Key size','Created'].map((h) => (
                  <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {vault.keys.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No keys</td></tr>
                )}
                {vault.keys.map((k) => (
                  <tr key={k} className="border-t border-gray-700/30">
                    <td className="px-4 py-2.5 text-blue-400">{k}</td>
                    <td className="px-4 py-2.5">RSA</td>
                    <td className="px-4 py-2.5">2048</td>
                    <td className="px-4 py-2.5 text-gray-400">{fmtDate(vault.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SectionCard>
        )}

        {tab === 'Certificates' && (
          <SectionCard title="Certificates">
            {vault.certificates.length === 0 ? (
              <p className="text-sm text-gray-400">No certificates stored in this vault.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {vault.certificates.map((certificate) => (
                  <span key={certificate} className="rounded-full bg-gray-700/40 px-3 py-1 text-sm text-gray-200">{certificate}</span>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'Access policies' && (
          <SectionCard title="Access policies">
            {vault.accessPolicies.length === 0 ? (
              <p className="text-sm text-gray-400">No access policies configured.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {vault.accessPolicies.map((policy) => (
                  <span key={policy} className="rounded-full bg-gray-700/40 px-3 py-1 text-sm text-gray-200">{policy}</span>
                ))}
              </div>
            )}
          </SectionCard>
        )}

        {tab === 'Tags' && <SectionCard title="Tags"><TagsDisplay tags={vault.tags} /></SectionCard>}
        {tab === 'IAM' && <SectionCard><IAMSection resourceId={vault.id} resourceName={vault.name} resourceType="Key Vault" /></SectionCard>}
        {tab === 'Diagnostics' && <DiagnosticsSection resourceId={vault.id} />}
      </div>

      {showAddSecret && <Modal onClose={() => setShowAddSecret(false)} title="Create a secret" size="sm">
        <div className="space-y-4">
          <div><label>Name</label><input value={secretForm.name} onChange={(e) => setSecretForm({...secretForm, name: e.target.value})} /></div>
          <div><label>Secret value</label>
            <input type="password" value={secretForm.value} onChange={(e) => setSecretForm({...secretForm, value: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowAddSecret(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleAddSecret}>Create</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}
