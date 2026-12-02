/**
 * Types TypeScript reflétant le schéma SQL Supabase (voir supabase/schema.sql).
 * Tenus à jour manuellement : toute évolution du schéma doit être répercutée ici.
 */

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed'

// NOTE : `type` et pas `interface` ci-dessous, volontairement. Une interface
// n'étend pas structurellement `Record<string, unknown>` dans une position
// conditionnelle (`extends`) en TypeScript, alors qu'un alias de type sur un
// littéral d'objet le fait. @supabase/postgrest-js contraint chaque table à
// `Row/Insert/Update extends Record<string, unknown>` (via GenericTable) : si
// ces types sont déclarés en `interface`, cette contrainte échoue silencieusement,
// `Schema` se résout en `never`, et .insert()/.update()/.upsert() cassent partout.
// C'était la cause exacte de l'échec de `npm run build`.
export type ProfileRow = {
  id: string
  full_name: string | null
  created_at: string
}

export type LabRow = {
  id: string
  title: string
  level: string
  description: string
}

export type UserProgressRow = {
  id: string
  user_id: string
  lab_id: string
  status: ProgressStatus
  current_step: number
  score: number
  started_at: string
  completed_at: string | null
}

export type LabEventRow = {
  id: string
  user_id: string
  lab_id: string
  step_number: number
  action_taken: string
  expected_action: string
  is_correct: boolean
  azure_message: string
  created_at: string
}

export type SkillRow = {
  id: string
  user_id: string
  skill_name: string
  unlocked_at: string
}

/**
 * NOTE : chaque table doit inclure `Relationships` et le schéma doit inclure
 * `Views` / `Functions`, même vides, pour satisfaire la contrainte générique
 * `GenericSchema` de @supabase/postgrest-js. Sans ça, TypeScript résout le
 * schéma en `never` et TOUTES les méthodes .insert()/.update()/.upsert()
 * cassent silencieusement (c'était le bug qui empêchait `npm run build`).
 */
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Partial<ProfileRow> & { id: string }
        Update: Partial<ProfileRow>
        Relationships: []
      }
      labs: {
        Row: LabRow
        Insert: LabRow
        Update: Partial<LabRow>
        Relationships: []
      }
      user_progress: {
        Row: UserProgressRow
        Insert: Partial<UserProgressRow> & { user_id: string; lab_id: string }
        Update: Partial<UserProgressRow>
        Relationships: []
      }
      lab_events: {
        Row: LabEventRow
        Insert: Omit<LabEventRow, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<LabEventRow>
        Relationships: []
      }
      skills: {
        Row: SkillRow
        Insert: Omit<SkillRow, 'id' | 'unlocked_at'> & { id?: string; unlocked_at?: string }
        Update: Partial<SkillRow>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
