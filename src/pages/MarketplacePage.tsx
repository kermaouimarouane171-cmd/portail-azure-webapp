import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader, SectionCard } from './shared'
import { serviceCatalog } from '../lib/simulator'

export default function MarketplacePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(serviceCatalog.map((service) => service.category))).sort()],
    [],
  )

  const filteredServices = serviceCatalog.filter((service) => {
    const matchesCategory = category === 'All' || service.category === category
    const query = search.toLowerCase()
    const matchesSearch =
      service.title.toLowerCase().includes(query) ||
      service.description.toLowerCase().includes(query) ||
      service.category.toLowerCase().includes(query)

    return matchesCategory && matchesSearch
  })

  return (
    <div className="px-6 py-5 space-y-5">
      <PageHeader
        title="Marketplace"
        subtitle="Browse the simulator service catalog and jump directly into a training surface."
      />

      <SectionCard title="Browse services">
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_240px]">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services..." />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <button
              key={service.id}
              onClick={() => void navigate(service.route)}
              className="overflow-hidden rounded-lg border border-gray-700/40 bg-gray-900/40 text-left transition hover:border-blue-500/40 hover:bg-gray-800/50"
            >
              <div className={`h-2 w-full bg-gradient-to-r ${service.accent}`} />
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-white">{service.title}</h3>
                  <span className="rounded-full bg-gray-700/50 px-2 py-0.5 text-xs text-gray-300">{service.category}</span>
                </div>
                <p className="text-sm leading-relaxed text-gray-400">{service.description}</p>
                <p className="text-xs uppercase tracking-wider text-blue-400">Open service</p>
              </div>
            </button>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <p className="py-10 text-center text-sm text-gray-500">No services match the current search.</p>
        )}
      </SectionCard>
    </div>
  )
}