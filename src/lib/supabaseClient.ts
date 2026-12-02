import { createClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/**
 * true si les clés Supabase sont renseignées. Permet à l'app de démarrer
 * en mode "hors-ligne" (simulateur seul, sans compte) tant que le .env
 * n'est pas rempli, plutôt que de planter au chargement.
 */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase = isSupabaseConfigured
  ? createClient<Database>(url, anonKey)
  : null
