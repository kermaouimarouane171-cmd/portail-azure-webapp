/**
 * Couche d'accès à la table skills : compétences débloquées par l'apprenant.
 */
import { supabase } from '../lib/supabaseClient'
import type { SkillRow } from '../types/database'

export async function fetchSkills(userId: string): Promise<SkillRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('skills')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false })

  if (error) {
    console.error('[skills] lecture échouée:', error.message)
    return []
  }
  return data ?? []
}

export async function unlockSkills(userId: string, skillNames: string[]): Promise<void> {
  if (!supabase || skillNames.length === 0) return
  const rows = skillNames.map((skill_name) => ({ user_id: userId, skill_name }))
  const { error } = await supabase
    .from('skills')
    .upsert(rows, { onConflict: 'user_id,skill_name', ignoreDuplicates: true })

  if (error) console.error('[skills] déblocage échoué:', error.message)
}
