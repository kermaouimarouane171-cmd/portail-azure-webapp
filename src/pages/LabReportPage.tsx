import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { AlertCircle, ArrowLeft, CheckCircle2, Download, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getLabById } from '../labs'
import { fetchLabEvents } from '../services/eventsService'
import { fetchProgressForLab } from '../services/progressService'
import { buildLabReport, type LabReport } from '../services/reportService'
import { exportLabReportToPdf } from '../lib/pdfExport'
import { SIMULATION_DISCLAIMER } from '../lib/simulationDisclaimer'

function fmtDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m} min ${s.toString().padStart(2, '0')} s`
}

export default function LabReportPage() {
  const { labId } = useParams<{ labId: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [report, setReport] = useState<LabReport | null>(null)
  const [loading, setLoading] = useState(true)

  const lab = labId ? getLabById(labId) : undefined

  useEffect(() => {
    // Le rendu retourne plus bas si `!user || !lab`, avant d'utiliser
    // `loading` : pas besoin de le mettre à jour ici dans ce cas.
    if (!user || !lab) return
    void Promise.all([fetchLabEvents(user.id, lab.id), fetchProgressForLab(user.id, lab.id)]).then(([events, progress]) => {
      setReport(buildLabReport(lab, events, progress))
      setLoading(false)
    })
  }, [user, lab])

  if (!lab) return <div className="px-6 py-10 text-gray-400">Lab introuvable.</div>
  if (!user) return <div className="px-6 py-10 text-gray-400">Connectez-vous pour consulter ce rapport.</div>
  if (loading) return <div className="px-6 py-10 text-gray-400">Chargement du rapport…</div>
  if (!report || report.steps.every((s) => s.attempts === 0)) {
    return (
      <div className="px-6 py-10 max-w-2xl mx-auto text-center text-gray-400">
        <p>Aucune activité enregistrée pour ce lab pour le moment.</p>
        <button onClick={() => void navigate('/dashboard')} className="mt-4 text-sky-400 hover:text-sky-300 text-sm">Retour au tableau de bord</button>
      </div>
    )
  }

  return (
    <div className="px-6 py-6 max-w-3xl mx-auto space-y-6">
      <button onClick={() => void navigate('/dashboard')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-white">
        <ArrowLeft size={14} /> Retour au tableau de bord
      </button>

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-sky-400 uppercase tracking-wide">Rapport de lab</p>
          <h1 className="text-xl font-semibold text-white">{report.lab.title}</h1>
          <p className="text-[11px] text-gray-600 mt-1">{SIMULATION_DISCLAIMER}</p>
        </div>
        <button onClick={() => exportLabReportToPdf(report)}
          className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm px-3 py-2 rounded font-medium shrink-0">
          <Download size={14} /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Durée totale', value: fmtDuration(report.totalDurationSeconds) },
          { label: 'Score', value: `${report.score}/100` },
          { label: 'Étapes réussies', value: `${report.stepsSucceeded}/${report.steps.length}` },
          { label: 'Étapes échouées', value: report.stepsFailed },
        ].map((s) => (
          <div key={s.label} className="bg-gray-800/50 border border-gray-700/40 rounded px-3 py-3">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-sm font-semibold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="text-sm font-semibold text-gray-200 mb-3">Détail étape par étape</h2>
        <div className="space-y-2">
          {report.steps.map((s) => (
            <div key={s.stepNumber} className="bg-gray-800/40 border border-gray-700/40 rounded-lg px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-white font-medium flex items-center gap-2">
                  {s.isCorrect ? <CheckCircle2 size={14} className="text-emerald-400" /> : <AlertCircle size={14} className="text-red-400" />}
                  {s.stepNumber}. {s.title}
                </p>
                <span className="text-xs text-gray-500">{s.attempts} tentative{s.attempts > 1 ? 's' : ''}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">{s.azureMessage}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <section className="bg-gray-800/40 border border-gray-700/40 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-emerald-400 mb-2 flex items-center gap-1.5"><TrendingUp size={14} /> Points forts</h3>
          {report.strengths.length === 0 ? (
            <p className="text-xs text-gray-500">Aucune étape réussie du premier coup.</p>
          ) : (
            <ul className="space-y-1">
              {report.strengths.map((s, i) => <li key={i} className="text-xs text-gray-300">• {s}</li>)}
            </ul>
          )}
        </section>
        <section className="bg-gray-800/40 border border-gray-700/40 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-1.5"><AlertCircle size={14} /> Erreurs récurrentes</h3>
          {report.recurringMistakes.length === 0 ? (
            <p className="text-xs text-gray-500">Aucune erreur récurrente : bravo !</p>
          ) : (
            <ul className="space-y-1">
              {report.recurringMistakes.map((s, i) => <li key={i} className="text-xs text-gray-300">• {s}</li>)}
            </ul>
          )}
        </section>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-gray-200 mb-2">Compétences validées</h3>
        {report.skillsValidated.length === 0 ? (
          <p className="text-xs text-gray-500">Lab non terminé : aucune compétence validée pour le moment.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {report.skillsValidated.map((skill) => (
              <span key={skill} className={clsx('text-xs px-3 py-1.5 rounded-full bg-amber-950/30 border border-amber-700/30 text-amber-200')}>
                {skill}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
