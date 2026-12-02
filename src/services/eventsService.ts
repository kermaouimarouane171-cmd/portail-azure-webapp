/**
 * Couche d'accès à la table lab_events : le journal détaillé de chaque
 * action de l'apprenant (correcte ou non) au sein d'un lab.
 */
import { supabase } from '../lib/supabaseClient'
import { createLogger } from '../lib/logger'
import type { LabEventRow } from '../types/database'

const log = createLogger('lab_events')

export type NewLabEvent = Omit<LabEventRow, 'id' | 'created_at'>

export async function logLabEvent(event: NewLabEvent): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('lab_events').insert(event)
  if (error) log.error("insertion échouée", error)
}

export async function fetchLabEvents(userId: string, labId: string): Promise<LabEventRow[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('lab_events')
    .select('*')
    .eq('user_id', userId)
    .eq('lab_id', labId)
    .order('created_at', { ascending: true })

  if (error) {
    log.error('lecture échouée', error)
    return []
  }
  return data ?? []
}

export async function fetchDistinctCompletedLabIds(userId: string): Promise<string[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('lab_events')
    .select('lab_id')
    .eq('user_id', userId)

  if (error) {
    log.error('lecture des lab_ids distincts échouée', error)
    return []
  }
  return Array.from(new Set((data ?? []).map((row) => row.lab_id)))
}
