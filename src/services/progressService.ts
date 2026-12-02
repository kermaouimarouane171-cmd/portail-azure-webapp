/**
 * Couche d'accès à la table user_progress : avancement de l'apprenant
 * dans chaque lab (étape courante, score, statut).
 */
import { supabase } from '../lib/supabaseClient'
import type { ProgressStatus, UserProgressRow } from '../types/database'

export async function fetchAllProgress(userId: string): Promise<UserProgressRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)

  if (error) {
    console.error('[user_progress] lecture échouée:', error.message)
    return []
  }
  return data ?? []
}

export async function fetchProgressForLab(userId: string, labId: string): Promise<UserProgressRow | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('lab_id', labId)
    .maybeSingle()

  if (error) {
    console.error('[user_progress] lecture échouée:', error.message)
    return null
  }
  return data
}

async function upsertProgress(userId: string, labId: string, patch: Partial<UserProgressRow>) {
  if (!supabase) return
  const { error } = await supabase
    .from('user_progress')
    .upsert({ user_id: userId, lab_id: labId, ...patch }, { onConflict: 'user_id,lab_id' })

  if (error) console.error('[user_progress] écriture échouée:', error.message)
}

export async function startLabProgress(userId: string, labId: string, currentStep: number) {
  await upsertProgress(userId, labId, {
    status: 'in_progress' as ProgressStatus,
    current_step: currentStep,
  })
}

export async function updateLabStep(userId: string, labId: string, currentStep: number, score: number) {
  await upsertProgress(userId, labId, { current_step: currentStep, score, status: 'in_progress' as ProgressStatus })
}

export async function completeLabProgress(userId: string, labId: string, score: number) {
  await upsertProgress(userId, labId, {
    status: 'completed' as ProgressStatus,
    score,
    completed_at: new Date().toISOString(),
  })
}
