import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Award, BookOpen, CheckCircle2, Clock, FileText, GraduationCap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLab } from '../context/LabContext'
import { fetchAllProgress } from '../services/progressService'
import { fetchSkills } from '../services/skillsService'
import type { SkillRow, UserProgressRow } from '../types/database'

export default function DashboardPage() {
  const { user, isConfigured } = useAuth()
  const { labs, startLab } = useLab()
  const navigate = useNavigate()

  const [progressRows, setProgressRows] = useState<UserProgressRow[]>([])
  const [skills, setSkills] = useState<SkillRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Le rendu retourne plus bas si `!user`, avant d'utiliser `loading` :
    // pas besoin de le mettre à jour ici dans ce cas.
    if (!user) return
    void Promise.all([fetchAllProgress(user.id), fetchSkills(user.id)]).then(([p, s]) => {
      setProgressRows(p)
      setSkills(s)
      setLoading(false)
    })
  }, [user])

  if (!isConfigured) {
    return (
      <div className="px-6 py-10 max-w-2xl mx-auto text-center text-gray-400">
        <p>Le tableau de bord nécessite Supabase. Renseignez le fichier .env pour l'activer.</p>
      </div>
    )
  }

  if (!user) {
    return <div className="px-6 py-10 text-center text-gray-400">Connectez-vous pour voir votre tableau de bord.</div>
  }

  const completed = progressRows.filter((p) => p.status === 'completed')
  const inProgress = progressRows.filter((p) => p.status === 'in_progress')

  function progressFor(labId: string) {
    return progressRows.find((p) => p.lab_id === labId)
  }

  return (
    <div className="px-6 py-6 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-600 to-indigo-500 flex items-center justify-center">
          <GraduationCap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">Mon tableau de bord</h1>
          <p className="text-sm text-gray-400">Suivi de votre progression et de vos compétences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-emerald-400" />
          <div><p className="text-2xl font-bold text-white">{completed.length}</p><p className="text-xs text-gray-400">Labs complétés</p></div>
        </div>
        <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg p-4 flex items-center gap-3">
          <Clock size={20} className="text-sky-400" />
          <div><p className="text-2xl font-bold text-white">{inProgress.length}</p><p className="text-xs text-gray-400">Labs en cours</p></div>
        </div>
        <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg p-4 flex items-center gap-3">
          <Award size={20} className="text-amber-400" />
          <div><p className="text-2xl font-bold text-white">{skills.length}</p><p className="text-xs text-gray-400">Compétences débloquées</p></div>
        </div>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={16} className="text-gray-400" />
          <h2 className="text-base font-semibold text-white">Mes labs</h2>
        </div>
        {loading ? (
          <p className="text-sm text-gray-500">Chargement…</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {labs.map((lab) => {
              const p = progressFor(lab.id)
              return (
                <div key={lab.id} className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-white">{lab.title}</p>
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full', {
                      'bg-emerald-900/50 text-emerald-400': p?.status === 'completed',
                      'bg-sky-900/50 text-sky-400': p?.status === 'in_progress',
                      'bg-gray-700 text-gray-400': !p || p.status === 'not_started',
                    })}>
                      {p?.status === 'completed' ? 'Complété' : p?.status === 'in_progress' ? 'En cours' : 'Non commencé'}
                    </span>
                  </div>
                  {p && <p className="text-xs text-gray-500">Score : {p.score}/100 · Étape {p.current_step}/{lab.steps.length}</p>}
                  <div className="flex items-center gap-2 mt-1">
                    <button onClick={() => startLab(lab.id)}
                      className="text-xs bg-sky-600 hover:bg-sky-700 text-white px-3 py-1.5 rounded font-medium">
                      {p?.status === 'completed' ? 'Revoir' : p ? 'Reprendre' : 'Commencer'}
                    </button>
                    {p && (
                      <button onClick={() => void navigate(`/reports/${lab.id}`)}
                        className="flex items-center gap-1 text-xs text-gray-300 hover:text-white border border-gray-600 px-3 py-1.5 rounded">
                        <FileText size={12} /> Rapport
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center gap-2 mb-3">
          <Award size={16} className="text-amber-400" />
          <h2 className="text-base font-semibold text-white">Ce que je sais faire maintenant</h2>
        </div>
        {skills.length === 0 ? (
          <p className="text-sm text-gray-500">Terminez un lab pour débloquer vos premières compétences.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span key={s.id} className="flex items-center gap-1.5 bg-amber-950/30 border border-amber-700/30 text-amber-200 text-xs px-3 py-1.5 rounded-full">
                <CheckCircle2 size={12} /> {s.skill_name}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
