/**
 * Types du moteur de "Labs guidés" (walkthroughs pédagogiques).
 * Un Lab est une suite d'étapes numérotées qui guide l'apprenant dans une
 * tâche réelle du portail, avec mise en surbrillance et validation d'action.
 */
import type { SimulatorState } from '../lib/simulator'

export type LabLevel = 'Débutant' | 'Intermédiaire' | 'Avancé'

/** Contexte fourni à chaque fonction de validation d'étape. */
export interface LabValidationContext {
  /** Chemin de route courant (ex: "/virtual-machines"). */
  pathname: string
  /** État complet du simulateur Azure (ressources créées, etc.). */
  state: SimulatorState
  /** Renvoie true si un élément correspond au sélecteur CSS donné. */
  hasElement: (selector: string) => boolean
  /** Nombre d'éléments correspondant au sélecteur CSS donné. */
  countElements: (selector: string) => number
  /** Valeur courante d'un champ (input/select/textarea) ciblé par sélecteur. */
  getValue: (selector: string) => string
  /** État coché d'une case à cocher ciblée par sélecteur. */
  isChecked: (selector: string) => boolean
}

export interface LabStep {
  /** Identifiant unique de l'étape au sein du lab. */
  id: string
  /** Titre court affiché dans le panneau. */
  title: string
  /** Instruction claire de l'action à effectuer. */
  instruction: string
  /** Bloc "Pourquoi ?" : objectif pédagogique de l'étape. */
  why: string
  /**
   * Valeur de l'attribut data-tour de l'élément à mettre en surbrillance.
   * Si absent, aucun halo n'est affiché (ex: action sur une ligne dynamique).
   */
  target?: string
  /** Message d'astuce affiché à la demande (bouton "Astuce"). */
  hint: string
  /**
   * Message façon "notification Azure" affiché quand l'étape est validée.
   * Ton et style imitent le portail Azure, sans jamais s'en réclamer.
   */
  azureSuccessMessage: string
  /** Message façon "notification Azure" affiché quand l'action est incorrecte/incomplète. */
  azureErrorMessage: string
  /** Renvoie true lorsque l'apprenant a effectué la bonne action. */
  validate: (ctx: LabValidationContext) => boolean
}

export interface Lab {
  id: string
  title: string
  description: string
  level: LabLevel
  /** Durée estimée en minutes. */
  durationMinutes: number
  /** Route de départ conseillée pour démarrer le lab. */
  startRoute: string
  steps: LabStep[]
  /** Écran de fin : points clés à retenir. */
  keyTakeaways: string[]
  /** Compétences débloquées (table skills) une fois le lab terminé. */
  skills: string[]
  /** Identifiant du lab suivant suggéré, le cas échéant. */
  nextLabId?: string
}

export interface LabProgressEntry {
  /** Index de l'étape courante (ou steps.length si le lab est terminé). */
  currentStepIndex: number
  completed: boolean
  completedAt?: string
}

export type LabProgressMap = Record<string, LabProgressEntry>
