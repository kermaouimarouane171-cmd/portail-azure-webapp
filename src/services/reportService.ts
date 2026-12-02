/**
 * Construction du rapport de fin de lab, exclusivement à partir des données
 * réellement enregistrées dans lab_events + user_progress (aucune donnée
 * inventée). Voir aussi src/lib/pdfExport.ts pour l'export PDF côté client.
 */
import type { Lab } from '../types/lab'
import type { LabEventRow, UserProgressRow } from '../types/database'

export interface LabReportStep {
  stepNumber: number
  title: string
  instruction: string
  actionTaken: string
  isCorrect: boolean
  azureMessage: string
  attempts: number
}

export interface LabReport {
  lab: Lab
  generatedAt: string
  totalDurationSeconds: number
  score: number
  stepsSucceeded: number
  stepsFailed: number
  steps: LabReportStep[]
  strengths: string[]
  recurringMistakes: string[]
  skillsValidated: string[]
}

/**
 * Regroupe les événements par étape et construit le rapport final.
 * `events` doit être trié par created_at croissant (c'est le cas via
 * fetchLabEvents, qui trie déjà côté requête Supabase).
 */
export function buildLabReport(lab: Lab, events: LabEventRow[], progress: UserProgressRow | null): LabReport {
  const byStep = new Map<number, LabEventRow[]>()
  for (const event of events) {
    const list = byStep.get(event.step_number) ?? []
    list.push(event)
    byStep.set(event.step_number, list)
  }

  const steps: LabReportStep[] = lab.steps.map((stepDef, index) => {
    const stepEvents = byStep.get(index) ?? []
    const lastEvent = stepEvents[stepEvents.length - 1]
    return {
      stepNumber: index + 1,
      title: stepDef.title,
      instruction: stepDef.instruction,
      actionTaken: lastEvent?.action_taken ?? 'Étape non atteinte',
      isCorrect: lastEvent?.is_correct ?? false,
      azureMessage: lastEvent?.azure_message ?? '—',
      attempts: stepEvents.length,
    }
  })

  const stepsSucceeded = steps.filter((s) => s.isCorrect).length
  const stepsFailed = steps.length - stepsSucceeded

  const totalAttempts = events.length
  const score = progress?.score ?? (steps.length > 0 ? Math.round((100 * steps.length) / Math.max(totalAttempts, steps.length)) : 0)

  const startedAt = progress?.started_at ? new Date(progress.started_at).getTime() : undefined
  const completedAt = progress?.completed_at ? new Date(progress.completed_at).getTime() : undefined
  const firstEvent = events[0] ? new Date(events[0].created_at).getTime() : undefined
  const lastEventTime = events[events.length - 1] ? new Date(events[events.length - 1].created_at).getTime() : undefined
  const start = startedAt ?? firstEvent
  const end = completedAt ?? lastEventTime
  const totalDurationSeconds = start && end && end > start ? Math.round((end - start) / 1000) : 0

  const strengths = steps
    .filter((s) => s.isCorrect && s.attempts === 1)
    .map((s) => s.title)

  const recurringMistakes = steps
    .filter((s) => s.attempts > 1)
    .map((s) => `${s.title} (${s.attempts} tentatives)`)

  const skillsValidated = progress?.status === 'completed' ? lab.skills : []

  return {
    lab,
    generatedAt: new Date().toISOString(),
    totalDurationSeconds,
    score,
    stepsSucceeded,
    stepsFailed,
    steps,
    strengths,
    recurringMistakes,
    skillsValidated,
  }
}
