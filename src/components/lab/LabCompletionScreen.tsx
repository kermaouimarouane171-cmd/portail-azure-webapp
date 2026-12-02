import { CheckCircle2, FileText, RotateCcw, X, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useLab } from '../../context/LabContext'
import { useAuth } from '../../context/AuthContext'
import { getLabById } from '../../labs'

/** Écran de fin de lab : récapitulatif + points clés + suggestion du lab suivant. */
export function LabCompletionScreen() {
  const { activeLab, exitLab, restartLab, startLab } = useLab()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!activeLab) return null
  const nextLab = activeLab.nextLabId ? getLabById(activeLab.nextLabId) : undefined

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-800 border border-sky-600/40 rounded-lg shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-800/50 to-sky-800/40 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <CheckCircle2 size={22} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-emerald-300 uppercase tracking-wide">Lab terminé</p>
            <h2 className="text-lg font-semibold text-white">{activeLab.title}</h2>
          </div>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-sm text-gray-300">Bravo ! Voici ce que vous venez d'apprendre :</p>
          <ul className="space-y-2">
            {activeLab.keyTakeaways.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                {point}
              </li>
            ))}
          </ul>

          {nextLab && (
            <div className="bg-sky-950/40 border border-sky-700/30 rounded px-4 py-3">
              <p className="text-xs text-sky-300 uppercase tracking-wide mb-1">Suggestion</p>
              <p className="text-sm text-white font-medium mb-2">{nextLab.title}</p>
              <button onClick={() => startLab(nextLab.id)}
                className="flex items-center gap-1 text-xs text-sky-300 hover:text-sky-200 font-medium">
                Commencer ce lab <ArrowRight size={13} />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-700 gap-2 flex-wrap">
          <button onClick={() => restartLab(activeLab.id)}
            className="flex items-center gap-1.5 text-sm text-gray-300 hover:text-white">
            <RotateCcw size={14} /> Recommencer
          </button>
          <div className="flex items-center gap-2">
            {user && (
              <button onClick={() => { const id = activeLab.id; exitLab(); void navigate(`/reports/${id}`) }}
                className="flex items-center gap-1.5 text-sm border border-gray-600 text-gray-300 hover:text-white px-3 py-2 rounded">
                <FileText size={14} /> Voir le rapport
              </button>
            )}
            <button onClick={() => { exitLab(); void navigate('/labs') }}
              className="flex items-center gap-1.5 text-sm bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded font-medium">
              <X size={14} /> Retour aux labs
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
