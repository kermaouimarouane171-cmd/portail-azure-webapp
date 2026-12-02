import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { labs, getLabById } from '../labs'
import type { Lab, LabProgressMap, LabValidationContext } from '../types/lab'
import { useAzurePortal } from './AzurePortalContext'
import { useAuth } from './AuthContext'
import { logLabEvent } from '../services/eventsService'
import { completeLabProgress, startLabProgress, updateLabStep } from '../services/progressService'
import { unlockSkills } from '../services/skillsService'

const STORAGE_KEY = 'azure-lab-progress:v1'

function loadProgress(): LabProgressMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as LabProgressMap) : {}
  } catch {
    return {}
  }
}

function domHelpers(): Pick<LabValidationContext, 'hasElement' | 'countElements' | 'getValue' | 'isChecked'> {
  return {
    hasElement: (selector) => document.querySelector(selector) !== null,
    countElements: (selector) => document.querySelectorAll(selector).length,
    getValue: (selector) => {
      const el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null = document.querySelector(selector)
      return el?.value ?? ''
    },
    isChecked: (selector) => {
      const el: HTMLInputElement | null = document.querySelector(selector)
      return el?.checked ?? false
    },
  }
}

export interface LabAttemptMessage {
  text: string
  correct: boolean
}

interface LabContextValue {
  labs: Lab[]
  progress: LabProgressMap
  activeLab: Lab | null
  activeStepIndex: number
  isCurrentStepValid: boolean
  showHint: boolean
  isLabComplete: boolean
  lastAttemptMessage: LabAttemptMessage | null
  startLab: (labId: string) => void
  exitLab: () => void
  /** Valide (ou non) l'étape courante, journalise la tentative, et avance si correcte. */
  attemptStep: () => void
  prevStep: () => void
  toggleHint: () => void
  restartLab: (labId: string) => void
  progressRatio: (labId: string) => number
}

const LabContext = createContext<LabContextValue | null>(null)

export function LabProvider({ children }: { children: ReactNode }) {
  const { state } = useAzurePortal()
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const [progress, setProgress] = useState<LabProgressMap>(() => loadProgress())
  const [activeLabId, setActiveLabId] = useState<string | null>(null)
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [isCurrentStepValid, setIsCurrentStepValid] = useState(false)
  const [lastAttemptMessage, setLastAttemptMessage] = useState<LabAttemptMessage | null>(null)
  const [attempts, setAttempts] = useState<Record<string, number>>({})

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  const activeLab = activeLabId ? getLabById(activeLabId) ?? null : null
  const isLabComplete = Boolean(activeLab && activeStepIndex >= activeLab.steps.length)

  const buildValidationContext = useCallback((): LabValidationContext => {
    return {
      pathname: location.pathname,
      state,
      ...domHelpers(),
    }
  }, [location.pathname, state])

  // Revalide en continu l'étape courante (poll léger) pour afficher un signal
  // visuel de progression avant que l'apprenant ne clique sur "Suivant".
  useEffect(() => {
    if (!activeLab || isLabComplete) {
      // Différé au micro-tâche suivante pour rester hors de la phase de
      // commit synchrone de l'effet (voir la même remarque dans LabHighlight).
      queueMicrotask(() => setIsCurrentStepValid(false))
      return
    }
    const step = activeLab.steps[activeStepIndex]
    if (!step) return

    function check() {
      if (!step) return
      setIsCurrentStepValid(step.validate(buildValidationContext()))
    }

    queueMicrotask(check)
    const interval = setInterval(check, 400)
    return () => clearInterval(interval)
  }, [activeLab, activeStepIndex, isLabComplete, buildValidationContext])

  const startLab = useCallback((labId: string) => {
    const lab = getLabById(labId)
    if (!lab) return
    const existing = progress[labId]
    const resumeIndex = existing && !existing.completed ? existing.currentStepIndex : 0
    setActiveLabId(labId)
    setActiveStepIndex(resumeIndex)
    setShowHint(false)
    setLastAttemptMessage(null)
    setAttempts({})
    setProgress((prev) => ({
      ...prev,
      [labId]: { currentStepIndex: resumeIndex, completed: false },
    }))
    if (user) void startLabProgress(user.id, labId, resumeIndex)
    void navigate(lab.startRoute)
  }, [progress, navigate, user])

  const exitLab = useCallback(() => {
    setActiveLabId(null)
    setShowHint(false)
    setLastAttemptMessage(null)
  }, [])

  const restartLab = useCallback((labId: string) => {
    setProgress((prev) => ({ ...prev, [labId]: { currentStepIndex: 0, completed: false } }))
    startLab(labId)
  }, [startLab])

  const attemptStep = useCallback(() => {
    if (!activeLab || isLabComplete) return
    const step = activeLab.steps[activeStepIndex]
    if (!step) return

    const valid = step.validate(buildValidationContext())
    const attemptKey = `${activeLab.id}::${activeStepIndex}`
    const attemptNumber = (attempts[attemptKey] ?? 0) + 1
    setAttempts((prev) => ({ ...prev, [attemptKey]: attemptNumber }))

    const azureMessage = valid ? step.azureSuccessMessage : step.azureErrorMessage
    setLastAttemptMessage({ text: azureMessage, correct: valid })

    if (user) {
      void logLabEvent({
        user_id: user.id,
        lab_id: activeLab.id,
        step_number: activeStepIndex,
        action_taken: valid ? step.instruction : `Tentative incorrecte (#${attemptNumber})`,
        expected_action: step.instruction,
        is_correct: valid,
        azure_message: azureMessage,
      })
    }

    if (!valid) return

    const nextIndex = activeStepIndex + 1
    const completed = nextIndex >= activeLab.steps.length
    const priorAttemptsForLab = Object.entries(attempts)
      .filter(([key]) => key.startsWith(`${activeLab.id}::`) && key !== attemptKey)
      .reduce((sum, [, count]) => sum + count, 0)
    const totalAttempts = priorAttemptsForLab + attemptNumber
    const score = Math.min(100, Math.round((100 * activeLab.steps.length) / Math.max(totalAttempts, activeLab.steps.length)))

    setProgress((prev) => ({
      ...prev,
      [activeLab.id]: {
        currentStepIndex: nextIndex,
        completed,
        completedAt: completed ? new Date().toISOString() : prev[activeLab.id]?.completedAt,
      },
    }))
    setActiveStepIndex(nextIndex)
    setShowHint(false)

    if (user) {
      if (completed) {
        void completeLabProgress(user.id, activeLab.id, score)
        void unlockSkills(user.id, activeLab.skills)
      } else {
        void updateLabStep(user.id, activeLab.id, nextIndex, score)
      }
    }
  }, [activeLab, activeStepIndex, isLabComplete, attempts, user, buildValidationContext])

  const prevStep = useCallback(() => {
    setActiveStepIndex((current) => Math.max(current - 1, 0))
    setShowHint(false)
    setLastAttemptMessage(null)
  }, [])

  const toggleHint = useCallback(() => setShowHint((v) => !v), [])

  const progressRatio = useCallback((labId: string) => {
    const lab = getLabById(labId)
    if (!lab || lab.steps.length === 0) return 0
    const entry = progress[labId]
    if (!entry) return 0
    if (entry.completed) return 1
    return Math.min(entry.currentStepIndex / lab.steps.length, 1)
  }, [progress])

  const value: LabContextValue = {
    labs,
    progress,
    activeLab,
    activeStepIndex,
    isCurrentStepValid,
    showHint,
    isLabComplete,
    lastAttemptMessage,
    startLab,
    exitLab,
    attemptStep,
    prevStep,
    toggleHint,
    restartLab,
    progressRatio,
  }

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>
}

// Provider et hook co-localisés à dessein (pattern React idiomatique) ;
// impacte seulement le confort du Fast Refresh en dev, pas la correction en production.
// eslint-disable-next-line react-refresh/only-export-components
export function useLab() {
  const ctx = useContext(LabContext)
  if (!ctx) throw new Error('useLab must be used inside LabProvider')
  return ctx
}
