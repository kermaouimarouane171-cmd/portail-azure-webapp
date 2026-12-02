import clsx from 'clsx'
import { Clock, GraduationCap, PlayCircle, RotateCcw } from 'lucide-react'
import { useLab } from '../context/LabContext'

export default function LabsHomePage() {
  const { labs, progress, progressRatio, startLab, restartLab } = useLab()

  return (
    <div className="px-6 py-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-600 to-indigo-500 flex items-center justify-center">
          <GraduationCap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">Labs guidés</h1>
          <p className="text-sm text-gray-400">
            Apprenez le portail Azure pas à pas, avec des instructions et une validation en temps réel.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {labs.map((lab) => {
          const ratio = progressRatio(lab.id)
          const entry = progress[lab.id]
          const started = Boolean(entry)
          const completed = Boolean(entry?.completed)

          return (
            <div key={lab.id}
              className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base font-semibold text-white">{lab.title}</h2>
                <span className={clsx('text-xs px-2 py-0.5 rounded-full shrink-0', {
                  'bg-green-900/50 text-green-400': lab.level === 'Débutant',
                  'bg-yellow-900/50 text-yellow-400': lab.level === 'Intermédiaire',
                  'bg-red-900/50 text-red-400': lab.level === 'Avancé',
                })}>{lab.level}</span>
              </div>

              <p className="text-sm text-gray-400 leading-relaxed flex-1">{lab.description}</p>

              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Clock size={12} /> {lab.durationMinutes} min · {lab.steps.length} étapes
              </div>

              <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div className={clsx('h-full transition-all', completed ? 'bg-emerald-500' : 'bg-sky-500')}
                  style={{ width: `${ratio * 100}%` }} />
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => startLab(lab.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-3 py-2 rounded transition-colors">
                  <PlayCircle size={15} />
                  {completed ? 'Revoir le lab' : started ? 'Reprendre' : 'Commencer'}
                </button>
                {started && (
                  <button onClick={() => restartLab(lab.id)} title="Recommencer depuis le début"
                    className="p-2 rounded border border-gray-600 text-gray-400 hover:text-white hover:bg-gray-700">
                    <RotateCcw size={14} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
