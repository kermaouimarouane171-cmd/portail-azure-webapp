import clsx from 'clsx'
import { AlertCircle, CheckCircle2, ChevronLeft, HelpCircle, Lightbulb, X } from 'lucide-react'
import { useLab } from '../../context/LabContext'
import { SIMULATION_DISCLAIMER } from '../../lib/simulationDisclaimer'

/** Panneau latéral affiché pendant le déroulement d'un lab guidé. */
export function LabStepPanel() {
  const {
    activeLab, activeStepIndex, isCurrentStepValid, showHint, lastAttemptMessage,
    toggleHint, attemptStep, prevStep, exitLab,
  } = useLab()

  if (!activeLab) return null
  const step = activeLab.steps[activeStepIndex]
  if (!step) return null

  const total = activeLab.steps.length

  return (
    <aside className="fixed top-16 right-4 z-[50] w-[22rem] max-w-[calc(100vw-2rem)] bg-gray-800 border border-sky-600/40 rounded-lg shadow-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-sky-800/60 to-indigo-800/40">
        <div className="min-w-0">
          <p className="text-xs text-sky-300 uppercase tracking-wide truncate">{activeLab.title}</p>
          <p className="text-sm font-semibold text-white">Étape {activeStepIndex + 1}/{total}</p>
        </div>
        <button onClick={exitLab} aria-label="Quitter le lab" className="text-gray-300 hover:text-white shrink-0">
          <X size={16} />
        </button>
      </div>

      <div className="h-1.5 bg-gray-700">
        <div className="h-full bg-sky-500 transition-all" style={{ width: `${(activeStepIndex / total) * 100}%` }} />
      </div>

      <div className="px-4 py-4 space-y-3">
        <p className="text-sm font-semibold text-white">{step.title}</p>
        <p className="text-sm text-gray-300 leading-relaxed">{step.instruction}</p>

        <div className="bg-sky-950/40 border border-sky-700/30 rounded px-3 py-2">
          <p className="text-xs font-semibold text-sky-300 mb-1 flex items-center gap-1">
            <HelpCircle size={12} /> Pourquoi ?
          </p>
          <p className="text-xs text-gray-300 leading-relaxed">{step.why}</p>
        </div>

        {showHint && (
          <div className="bg-amber-950/30 border border-amber-700/30 rounded px-3 py-2 flex items-start gap-2">
            <Lightbulb size={13} className="text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-200 leading-relaxed">{step.hint}</p>
          </div>
        )}

        {lastAttemptMessage ? (
          <div className={clsx('flex items-start gap-2 text-xs rounded px-3 py-2 border',
            lastAttemptMessage.correct
              ? 'bg-green-900/30 text-green-300 border-green-700/30'
              : 'bg-red-950/30 text-red-300 border-red-700/30')}>
            {lastAttemptMessage.correct ? <CheckCircle2 size={14} className="shrink-0 mt-0.5" /> : <AlertCircle size={14} className="shrink-0 mt-0.5" />}
            <span className="leading-relaxed">{lastAttemptMessage.text}</span>
          </div>
        ) : (
          <div className={clsx('flex items-center gap-2 text-xs rounded px-3 py-2',
            isCurrentStepValid ? 'bg-green-900/30 text-green-400' : 'bg-gray-700/40 text-gray-400')}>
            <CheckCircle2 size={14} />
            {isCurrentStepValid ? 'Action détectée, cliquez sur Suivant.' : "En attente de l'action attendue…"}
          </div>
        )}

        <p className="text-[10px] text-gray-600 leading-snug">{SIMULATION_DISCLAIMER}</p>
      </div>

      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-700">
        <button onClick={prevStep} disabled={activeStepIndex === 0}
          className="flex items-center gap-1 text-xs text-gray-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed">
          <ChevronLeft size={14} /> Précédent
        </button>
        <button onClick={toggleHint}
          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1">
          <Lightbulb size={13} /> Astuce
        </button>
        <button onClick={attemptStep}
          className={clsx('flex items-center gap-1 text-xs px-3 py-1.5 rounded font-medium transition-colors',
            isCurrentStepValid
              ? 'bg-sky-600 hover:bg-sky-700 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300')}>
          Suivant
        </button>
      </div>
    </aside>
  )
}
