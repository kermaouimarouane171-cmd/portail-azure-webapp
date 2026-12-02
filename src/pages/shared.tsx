/* eslint-disable react-refresh/only-export-components */
/**
 * Shared UI primitives reused across all pages.
 */
import { useState } from 'react'
import clsx from 'clsx'
import {
  Plus,
  Star,
  X,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAzurePortal } from '../context/AzurePortalContext'
import type { KeyValueTag, RoleName, PrincipalType, DiagnosticSettings } from '../lib/simulator'

// ── Status badge ──────────────────────────────────────────────────────────────
export function StatusBadge({ status }: { status?: string }) {
  if (!status) return null
  const color =
    status === 'Running'    || status === 'Succeeded' ? 'bg-green-900/50 text-green-400' :
    status === 'Stopped'    || status === 'Warning'   ? 'bg-yellow-900/50 text-yellow-400' :
    status === 'Deallocated'|| status === 'Disabled'  ? 'bg-gray-700 text-gray-400' :
    status === 'Failed'     || status === 'Deleting'  ? 'bg-red-900/50 text-red-400' :
    status === 'Deploying'                            ? 'bg-blue-900/50 text-blue-400' :
    status === 'Healthy'                              ? 'bg-green-900/50 text-green-400' :
    status === 'Due'                                  ? 'bg-yellow-900/50 text-yellow-400' :
    status === 'Paid'                                 ? 'bg-green-900/50 text-green-400' :
    'bg-gray-700 text-gray-400'
  return (
    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', color)}>{status}</span>
  )
}

// ── Page header ───────────────────────────────────────────────────────────────
export function PageHeader({
  title,
  subtitle,
  onAdd,
  addLabel = 'Create',
  addTourId,
  extra,
}: {
  title: string
  subtitle?: string
  onAdd?: () => void
  addLabel?: string
  /** Attribut data-tour posé sur le bouton d'ajout, utilisé par le moteur de labs guidés. */
  addTourId?: string
  extra?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between px-6 py-5 border-b border-gray-700/40">
      <div>
        <h1 className="text-xl font-semibold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2">
        {extra}
        {onAdd && (
          <button onClick={onAdd} data-tour={addTourId}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors">
            <Plus size={15} /> {addLabel}
          </button>
        )}
      </div>
    </div>
  )
}

// ── Detail header ──────────────────────────────────────────────────────────────
export function DetailHeader({
  name,
  type,
  status,
  location,
  subscription,
  resourceGroup,
  onAddFavorite,
  isFavorite,
  actions,
}: {
  name: string
  type: string
  status?: string
  location: string
  subscription: string
  resourceGroup?: string
  onAddFavorite?: () => void
  isFavorite?: boolean
  actions?: React.ReactNode
}) {
  return (
    <div className="px-6 py-5 border-b border-gray-700/40 bg-gray-900/30">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-semibold text-white">{name}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-gray-400">{type}</p>
        </div>
        <div className="flex items-center gap-2">
          {onAddFavorite && (
            <button onClick={onAddFavorite}
              className={clsx('p-2 rounded border transition-colors',
                isFavorite ? 'border-yellow-500/50 text-yellow-400 bg-yellow-900/20' : 'border-gray-600 text-gray-400 hover:text-yellow-400')}>
              <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          )}
          {actions}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-400">
        <span><span className="text-gray-500">Location: </span><span className="text-gray-200">{location}</span></span>
        <span><span className="text-gray-500">Subscription: </span><span className="text-gray-200">{subscription}</span></span>
        {resourceGroup && (
          <span><span className="text-gray-500">Resource group: </span><span className="text-gray-200">{resourceGroup}</span></span>
        )}
      </div>
    </div>
  )
}

// ── Info grid ─────────────────────────────────────────────────────────────────
export function InfoGrid({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(({ label, value }) => (
        <div key={label} className="bg-gray-800/50 rounded px-4 py-3 border border-gray-700/40">
          <p className="text-xs text-gray-500 mb-1">{label}</p>
          <p className="text-sm text-gray-200 break-all">{value ?? '—'}</p>
        </div>
      ))}
    </div>
  )
}

// ── Tab bar ───────────────────────────────────────────────────────────────────
export function TabBar({
  tabs,
  active,
  onChange,
}: {
  tabs: string[]
  active: string
  onChange: (tab: string) => void
}) {
  return (
    <div className="flex border-b border-gray-700 px-6 bg-gray-900/30 shrink-0">
      {tabs.map((tab) => (
        <button key={tab} onClick={() => onChange(tab)}
          className={clsx('px-4 py-3 text-sm border-b-2 transition-colors -mb-px',
            active === tab
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200')}>
          {tab}
        </button>
      ))}
    </div>
  )
}

// ── Generic modal ─────────────────────────────────────────────────────────────
export function Modal({
  title,
  onClose,
  children,
  size = 'md',
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={clsx('bg-gray-800 border border-gray-700 rounded-lg shadow-2xl w-full overflow-hidden flex flex-col max-h-[90vh]', widths[size])}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700 shrink-0">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  )
}

export function CreateWizardModal({
  title,
  subtitle,
  steps,
  activeStep,
  onStepChange,
  onClose,
  onNext,
  onBack,
  onSubmit,
  nextDisabled,
  submitDisabled,
  submitLabel = 'Create',
  submitTourId,
  lastStepNavTourId,
  children,
}: {
  title: string
  subtitle?: string
  steps: { title: string; description?: string }[]
  activeStep: number
  onStepChange: (step: number) => void
  onClose: () => void
  onNext: () => void
  onBack: () => void
  onSubmit: () => void
  nextDisabled?: boolean
  submitDisabled?: boolean
  submitLabel?: string
  /** Attribut data-tour posé sur le bouton final de création, pour les labs guidés. */
  submitTourId?: string
  /** Attribut data-tour posé sur l'entrée de navigation de la dernière étape ("Review + create"). */
  lastStepNavTourId?: string
  children: React.ReactNode
}) {
  const isLastStep = activeStep === steps.length - 1
  const isReviewStep = activeStep === steps.length - 2

  return (
    <Modal title={title} onClose={onClose} size="xl">
      <div className="flex min-h-[72vh] bg-gray-850">
        <aside className="w-72 shrink-0 border-r border-gray-700/70 bg-gradient-to-b from-slate-900 via-slate-900 to-gray-900">
          <div className="border-b border-gray-700/70 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">Create workflow</p>
            {subtitle && <p className="mt-2 text-sm leading-6 text-gray-300">{subtitle}</p>}
          </div>
          <div className="space-y-1 px-3 py-4">
            {steps.map((step, index) => {
              const visited = index < activeStep
              const current = index === activeStep

              return (
                <button
                  key={step.title}
                  type="button"
                  onClick={() => onStepChange(index)}
                  data-tour={index === steps.length - 1 ? lastStepNavTourId : undefined}
                  className={clsx(
                    'flex w-full items-start gap-3 rounded-lg border px-3 py-3 text-left transition-colors',
                    current
                      ? 'border-sky-500/60 bg-sky-500/10'
                      : 'border-transparent text-gray-400 hover:bg-gray-800/70 hover:text-gray-200',
                  )}
                >
                  <div
                    className={clsx(
                      'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold',
                      visited
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : current
                          ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                          : 'border-gray-600 bg-gray-800 text-gray-400',
                    )}
                  >
                    {visited ? <CheckCircle2 size={13} /> : index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className={clsx('text-sm font-medium', current ? 'text-white' : 'text-inherit')}>
                      {step.title}
                    </p>
                    {step.description && (
                      <p className="mt-1 text-xs leading-5 text-gray-500">{step.description}</p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="border-b border-gray-700/70 bg-gradient-to-r from-sky-950/70 via-transparent to-transparent px-6 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-sky-400">Step {activeStep + 1} of {steps.length}</p>
            <h3 className="mt-1 text-xl font-semibold text-white">{steps[activeStep]?.title}</h3>
            {steps[activeStep]?.description && (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-400">{steps[activeStep].description}</p>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

          <div className="flex items-center justify-between border-t border-gray-700/70 bg-gray-900/80 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-gray-600 bg-gray-800 px-4 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-700 hover:text-white"
            >
              Cancel
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                disabled={activeStep === 0}
                className="inline-flex items-center gap-1 rounded border border-gray-600 bg-gray-800 px-4 py-2 text-sm text-gray-300 transition-colors hover:bg-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
                Previous
              </button>

              {isLastStep ? (
                <button
                  type="button"
                  onClick={onSubmit}
                  disabled={submitDisabled}
                  data-tour={submitTourId}
                  className="rounded bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {submitLabel}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNext}
                  disabled={nextDisabled}
                  className="inline-flex items-center gap-1 rounded bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isReviewStep ? 'Review + create' : 'Next'}
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export function ReviewSection({
  title,
  items,
}: {
  title: string
  items: { label: string; value: React.ReactNode }[]
}) {
  return (
    <SectionCard title={title} className="bg-gray-900/35">
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="rounded-lg border border-gray-700/50 bg-gray-800/60 px-4 py-3">
            <dt className="text-xs uppercase tracking-wide text-gray-500">{item.label}</dt>
            <dd className="mt-1 text-sm text-gray-200 break-words">{item.value || '—'}</dd>
          </div>
        ))}
      </dl>
    </SectionCard>
  )
}

// ── Confirm dialog ────────────────────────────────────────────────────────────
export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onClose,
  danger = true,
}: {
  title: string
  message: string
  onConfirm: () => void
  onClose: () => void
  danger?: boolean
}) {
  return (
    <Modal title={title} onClose={onClose} size="sm">
      <div className="px-5 py-4">
        <div className="flex items-start gap-3 mb-4">
          <AlertTriangle size={20} className="text-yellow-400 shrink-0 mt-0.5" />
          <p className="text-gray-300 text-sm leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={onClose}
            className="px-4 py-2 text-sm text-gray-300 bg-gray-700 hover:bg-gray-600 rounded border border-gray-600 transition-colors">
            Cancel
          </button>
          <button onClick={() => { onConfirm(); onClose() }}
            className={clsx('px-4 py-2 text-sm text-white rounded transition-colors',
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700')}>
            Confirm
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ── Tags display / editor ─────────────────────────────────────────────────────
export function TagsDisplay({ tags }: { tags: KeyValueTag[] }) {
  if (tags.length === 0) return <span className="text-gray-500 text-sm">No tags</span>
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t, i) => (
        <span key={i} className="flex items-center gap-1 text-xs bg-gray-700 rounded px-2 py-1 text-gray-200 border border-gray-600">
          <span className="text-gray-400">{t.key}:</span> {t.value}
        </span>
      ))}
    </div>
  )
}

export function TagsEditor({
  tags,
  onChange,
}: {
  tags: KeyValueTag[]
  onChange: (tags: KeyValueTag[]) => void
}) {
  function addTag() { onChange([...tags, { key: '', value: '' }]) }
  function removeTag(i: number) { onChange(tags.filter((_, idx) => idx !== i)) }
  function updateTag(i: number, field: 'key' | 'value', val: string) {
    const next = tags.map((t, idx) => idx === i ? { ...t, [field]: val } : t)
    onChange(next)
  }
  return (
    <div className="space-y-2">
      {tags.map((t, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input value={t.key} onChange={(e) => updateTag(i, 'key', e.target.value)}
            placeholder="Key" className="flex-1 text-sm" />
          <input value={t.value} onChange={(e) => updateTag(i, 'value', e.target.value)}
            placeholder="Value" className="flex-1 text-sm" />
          <button onClick={() => removeTag(i)} className="text-gray-500 hover:text-red-400">
            <X size={14} />
          </button>
        </div>
      ))}
      <button onClick={addTag}
        className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
        <Plus size={12} /> Add tag
      </button>
    </div>
  )
}

// ── IAM / Role assignments section ────────────────────────────────────────────
export function IAMSection({
  resourceId,
  resourceName,
  resourceType,
}: {
  resourceId: string
  resourceName: string
  resourceType: string
}) {
  const { state, createRoleAssignment } = useAzurePortal()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<{ principalName: string; principalType: PrincipalType; role: RoleName }>({
    principalName: '',
    principalType: 'User',
    role: 'Reader',
  })

  const assignments = state.roleAssignments.filter((a) => a.resourceId === resourceId)

  function handleAdd() {
    if (!form.principalName.trim()) return
    createRoleAssignment({ resourceId, resourceName, resourceType, ...form })
    setShowForm(false)
    setForm({ principalName: '', principalType: 'User', role: 'Reader' })
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-200">Role assignments</h3>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300">
          <Plus size={12} /> Add
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-700/50 rounded p-3 mb-3 border border-gray-600 space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <input
              value={form.principalName}
              onChange={(e) => setForm({ ...form, principalName: e.target.value })}
              placeholder="Principal name"
              className="text-sm col-span-3" />
            <select value={form.principalType}
              onChange={(e) => setForm({ ...form, principalType: e.target.value as PrincipalType })}
              className="text-sm">
              <option>User</option><option>Group</option>
            </select>
            <select value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as RoleName })}
              className="text-sm">
              <option>Owner</option><option>Contributor</option><option>Reader</option>
            </select>
            <button onClick={handleAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm rounded px-3">
              Add
            </button>
          </div>
        </div>
      )}

      {assignments.length === 0 ? (
        <p className="text-gray-500 text-sm">No role assignments</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 border-b border-gray-700">
              <th className="pb-2 font-medium">Principal</th>
              <th className="pb-2 font-medium">Type</th>
              <th className="pb-2 font-medium">Role</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.id} className="border-b border-gray-700/40">
                <td className="py-2 text-gray-200">{a.principalName}</td>
                <td className="py-2 text-gray-400">{a.principalType}</td>
                <td className="py-2">
                  <span className={clsx('text-xs px-2 py-0.5 rounded-full', {
                    'bg-purple-900/50 text-purple-300': a.role === 'Owner',
                    'bg-blue-900/50 text-blue-300':   a.role === 'Contributor',
                    'bg-gray-700 text-gray-300':       a.role === 'Reader',
                  })}>{a.role}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

// ── Diagnostics section ───────────────────────────────────────────────────────
export function DiagnosticsSection({ resourceId }: { resourceId: string }) {
  const { state, setDiagnostics } = useAzurePortal()
  const settings: DiagnosticSettings = state.diagnostics[resourceId] ?? { storage: false, logAnalytics: false }

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-200 mb-3">Diagnostic settings</h3>
      <div className="space-y-3">
        {([
          { key: 'storage'      as const, label: 'Archive to storage account' },
          { key: 'logAnalytics' as const, label: 'Send to Log Analytics workspace' },
        ]).map(({ key, label }) => (
          <label key={key} className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setDiagnostics(resourceId, { [key]: !settings[key] })}
              className={clsx('w-10 h-5 rounded-full transition-colors relative',
                settings[key] ? 'bg-blue-600' : 'bg-gray-600')}>
              <div className={clsx('absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                settings[key] ? 'translate-x-5' : 'translate-x-0.5')} />
            </div>
            <span className="text-sm text-gray-300">{label}</span>
            {settings[key] && <CheckCircle2 size={14} className="text-green-400" />}
          </label>
        ))}
      </div>
    </div>
  )
}

// ── Resource table ────────────────────────────────────────────────────────────
/** Affiche une valeur de cellule sans jamais produire "[object Object]". */
function formatCellValue(value: unknown): React.ReactNode {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  // `value` is narrowed to exclude null/undefined/object above; tsc confirms
  // this branch only sees primitives, but the lint rule's own narrowing
  // heuristic doesn't.
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  return String(value)
}

export function ResourceTable<T extends Record<string, unknown>>({
  columns,
  rows,
  onRowClick,
  emptyMessage = 'No resources found',
}: {
  columns: { key: keyof T | string; label: string; render?: (row: T) => React.ReactNode }[]
  rows: T[]
  onRowClick?: (row: T) => void
  emptyMessage?: string
}) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-500">
        <p className="text-sm">{emptyMessage}</p>
      </div>
    )
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-700 text-left">
            {columns.map((col) => (
              <th key={String(col.key)} className="px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}
              onClick={() => onRowClick?.(row)}
              className={clsx('border-b border-gray-700/40 hover:bg-gray-800/50 transition-colors',
                onRowClick && 'cursor-pointer')}>
              {columns.map((col) => (
                <td key={String(col.key)} className="px-4 py-3 text-gray-300">
                  {col.render ? col.render(row) : formatCellValue(row[col.key as string])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ── Section card ──────────────────────────────────────────────────────────────
export function SectionCard({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx('bg-gray-800/40 border border-gray-700/40 rounded-lg p-5', className)}>
      {title && <h3 className="text-sm font-semibold text-gray-200 mb-4">{title}</h3>}
      {children}
    </div>
  )
}

// ── Collapsible section ───────────────────────────────────────────────────────
export function Collapsible({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-gray-700/40 rounded-lg overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-800/60 hover:bg-gray-800 transition-colors">
        <span className="text-sm font-semibold text-gray-200">{title}</span>
        {open ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>
      {open && <div className="p-4 bg-gray-800/30">{children}</div>}
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
export function fmtDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    void navigator.clipboard.writeText(value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button onClick={copy}
      className="text-xs text-blue-400 hover:text-blue-300 border border-blue-500/30 rounded px-2 py-0.5 transition-colors">
      {copied ? 'Copied!' : 'Copy'}
    </button>
  )
}

export function ActionButton({
  icon: Icon,
  label,
  onClick,
  variant = 'default',
  disabled,
  tourId,
}: {
  icon: React.ComponentType<{ size?: number }>
  label: string
  onClick: () => void
  variant?: 'default' | 'danger' | 'primary'
  disabled?: boolean
  /** Attribut data-tour, utilisé par le moteur de labs guidés. */
  tourId?: string
}) {
  return (
    <button onClick={onClick} disabled={disabled} data-tour={tourId}
      className={clsx('flex items-center gap-1.5 px-3 py-1.5 text-sm rounded border transition-colors disabled:opacity-40 disabled:cursor-not-allowed', {
        'border-gray-600 text-gray-300 bg-gray-700/50 hover:bg-gray-700': variant === 'default',
        'border-red-600/50 text-red-400 bg-red-900/20 hover:bg-red-900/40': variant === 'danger',
        'border-blue-600 text-white bg-blue-600 hover:bg-blue-700': variant === 'primary',
      })}>
      <Icon size={14} />{label}
    </button>
  )
}
