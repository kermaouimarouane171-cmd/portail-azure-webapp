import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { getCurrentSession, onAuthStateChange, signInWithEmail, signOut, signUpWithEmail } from '../services/authService'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isConfigured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, fullName: string) => Promise<void>
  logOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  useEffect(() => {
    // `loading` est déjà initialisé à `isSupabaseConfigured` ci-dessus : si
    // Supabase n'est pas configuré, il vaut déjà `false`, rien à faire ici.
    if (!isSupabaseConfigured) return
    void getCurrentSession().then((session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })
    return onAuthStateChange((nextUser) => setUser(nextUser))
  }, [])

  const value: AuthContextValue = {
    user,
    loading,
    isConfigured: isSupabaseConfigured,
    signIn: async (email, password) => { await signInWithEmail(email, password) },
    signUp: async (email, password, fullName) => { await signUpWithEmail(email, password, fullName) },
    logOut: async () => { await signOut(); setUser(null) },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Provider et hook co-localisés à dessein (pattern React idiomatique) ;
// impacte seulement le confort du Fast Refresh en dev, pas la correction en production.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
