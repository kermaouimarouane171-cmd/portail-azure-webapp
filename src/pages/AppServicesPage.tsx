import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAzurePortal } from '../context/AzurePortalContext'
import { PageHeader, StatusBadge, CreateWizardModal, ReviewSection, SectionCard, TagsDisplay, TagsEditor, fmtDate } from './shared'
import type { KeyValueTag } from '../lib/simulator'

function CreateAppServiceModal({ onClose }: { onClose: () => void }) {
  const { state, createAppService } = useAzurePortal()
  const [step, setStep] = useState(0)
  const [tags, setTags] = useState<KeyValueTag[]>([])
  const [form, setForm] = useState({
    name: '',
    resourceGroup: state.resourceGroups[0]?.name ?? '',
    location: state.regions[0] ?? 'East US',
    publish: 'Code' as 'Code' | 'Container',
    runtime: '.NET 8',
    appServicePlan: 'Free F1',
    deploymentSource: 'GitHub',
    publicAccess: true,
    insights: true,
  })
  const [err, setErr] = useState('')

  const runtimeOptions = ['.NET 8', 'Node 20', 'Python 3.12', 'Java 21', 'PHP 8.2']
  const publishOptions: Array<'Code' | 'Container'> = ['Code', 'Container']
  const planOptions = ['Free F1', 'Basic B1', 'Standard S1', 'Premium P1v3']
  const deploymentOptions = ['GitHub', 'Azure Repos', 'Local Git', 'Azure Container Registry']
  const steps = [
    {
      title: 'Basics',
      description: 'Choose the app identity, resource group, region, and runtime stack.',
    },
    {
      title: 'Deployment',
      description: 'Define how the web app will be published into App Service.',
    },
    {
      title: 'Networking + monitoring',
      description: 'Apply inbound access and application monitoring defaults.',
    },
    {
      title: 'Tags',
      description: 'Add governance tags before deployment.',
    },
    {
      title: 'Review + create',
      description: 'Verify the App Service configuration before creating it.',
    },
  ]

  function handleCreate() {
    if (!form.name.trim() || !form.resourceGroup) {
      setErr('App name and resource group are required')
      return
    }

    createAppService({
      name: form.name.trim(),
      resourceGroup: form.resourceGroup,
      subscription: state.subscriptions[0] || 'Free Trial',
      location: form.location,
      publish: form.publish,
      runtime: form.runtime,
      appServicePlan: form.appServicePlan,
      tags,
    })
    onClose()
  }

  function handleNext() {
    if (step === 0 && (!form.name.trim() || !form.resourceGroup)) {
      setErr('App name and resource group are required')
      return
    }

    setErr('')
    setStep((current) => Math.min(current + 1, steps.length - 1))
  }

  return (
    <CreateWizardModal
      title="Create App Service"
      subtitle="App Service deploys web applications, APIs, and containers onto a fully managed platform."
      steps={steps}
      activeStep={step}
      onStepChange={setStep}
      onClose={onClose}
      onBack={() => setStep((current) => Math.max(current - 1, 0))}
      onNext={handleNext}
      onSubmit={handleCreate}
    >
      {step === 0 && (
        <SectionCard title="Project details">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs text-gray-400">App name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. training-web-app"
              />
              {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Subscription</label>
              <select value={state.subscriptions[0] || 'Free Trial'} disabled className="w-full opacity-80">
                <option>{state.subscriptions[0] || 'Free Trial'}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Resource group</label>
              <select value={form.resourceGroup} onChange={(e) => setForm({ ...form, resourceGroup: e.target.value })}>
                {state.resourceGroups.map((group) => <option key={group.name}>{group.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Region</label>
              <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}>
                {state.regions.map((region) => <option key={region}>{region}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Publish</label>
              <select value={form.publish} onChange={(e) => setForm({ ...form, publish: e.target.value as 'Code' | 'Container' })}>
                {publishOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">Runtime stack</label>
              <select value={form.runtime} onChange={(e) => setForm({ ...form, runtime: e.target.value })}>
                {runtimeOptions.map((runtime) => <option key={runtime}>{runtime}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-400">App Service plan</label>
              <select value={form.appServicePlan} onChange={(e) => setForm({ ...form, appServicePlan: e.target.value })}>
                {planOptions.map((plan) => <option key={plan}>{plan}</option>)}
              </select>
            </div>
          </div>
        </SectionCard>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <SectionCard title="Deployment source">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-gray-400">Publish mode</label>
                <select value={form.publish} onChange={(e) => setForm({ ...form, publish: e.target.value as 'Code' | 'Container' })}>
                  {publishOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-gray-400">Deployment source</label>
                <select value={form.deploymentSource} onChange={(e) => setForm({ ...form, deploymentSource: e.target.value })}>
                  {deploymentOptions.map((option) => <option key={option}>{option}</option>)}
                </select>
              </div>
            </div>
          </SectionCard>
        </div>
      )}

      {step === 2 && (
        <SectionCard title="App access and observability">
          <div className="space-y-3">
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={form.publicAccess} onChange={(e) => setForm({ ...form, publicAccess: e.target.checked })} />
              Enable public access from the default Azure App Service endpoint
            </label>
            <label className="flex items-center gap-3 rounded border border-gray-700/50 bg-gray-900/35 px-4 py-3 text-sm text-gray-300">
              <input type="checkbox" checked={form.insights} onChange={(e) => setForm({ ...form, insights: e.target.checked })} />
              Enable Application Insights for health and performance diagnostics
            </label>
          </div>
        </SectionCard>
      )}

      {step === 3 && (
        <SectionCard title="Tags">
          <p className="mb-4 text-sm leading-6 text-gray-400">
            Add ownership, application, or environment tags before the web app is deployed.
          </p>
          <TagsEditor tags={tags} onChange={setTags} />
        </SectionCard>
      )}

      {step === 4 && (
        <div className="space-y-5">
          <ReviewSection
            title="Basics"
            items={[
              { label: 'Subscription', value: state.subscriptions[0] || 'Free Trial' },
              { label: 'Resource group', value: form.resourceGroup || '—' },
              { label: 'Name', value: form.name || '—' },
              { label: 'Region', value: form.location },
              { label: 'Publish', value: form.publish },
              { label: 'Runtime stack', value: form.runtime },
              { label: 'Plan', value: form.appServicePlan },
            ]}
          />
          <ReviewSection
            title="Deployment and access"
            items={[
              { label: 'Deployment source', value: form.deploymentSource },
              { label: 'Public access', value: form.publicAccess ? 'Enabled' : 'Disabled' },
              { label: 'Application Insights', value: form.insights ? 'Enabled' : 'Disabled' },
            ]}
          />
          <SectionCard title="Tags">
            <TagsDisplay tags={tags.filter((tag) => tag.key.trim() && tag.value.trim())} />
          </SectionCard>
        </div>
      )}
    </CreateWizardModal>
  )
}

export default function AppServicesPage() {
  const navigate = useNavigate()
  const { state } = useAzurePortal()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('')

  const filtered = state.appServices.filter(
    (a) => a.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader title="App Services" subtitle="Web apps, mobile backends, and RESTful APIs"
        onAdd={() => setShowCreate(true)} />

      <input value={filter} onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter by name…" className="w-full max-w-sm" />

      <div className="border border-gray-700/40 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-800/60">
            <tr>{['Name','Runtime','Plan','Location','Status','Created'].map((h) => (
              <th key={h} className="px-4 py-2.5 text-left text-xs text-gray-400 font-semibold">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No app services found</td></tr>
            )}
            {filtered.map((app) => (
              <tr key={app.id} onClick={() => void navigate(`/app-services/${app.id}`)}
                className="border-t border-gray-700/30 hover:bg-gray-700/20 cursor-pointer">
                <td className="px-4 py-2.5 text-blue-400 font-medium">{app.name}</td>
                <td className="px-4 py-2.5">{app.runtime}</td>
                <td className="px-4 py-2.5">{app.appServicePlan}</td>
                <td className="px-4 py-2.5">{app.location}</td>
                <td className="px-4 py-2.5"><StatusBadge status={app.status} /></td>
                <td className="px-4 py-2.5 text-gray-400">{fmtDate(app.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreate && <CreateAppServiceModal onClose={() => setShowCreate(false)} />}
    </div>
  )
}
