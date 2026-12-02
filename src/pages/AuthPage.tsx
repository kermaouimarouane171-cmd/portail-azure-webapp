import { useState } from 'react'
import { GraduationCap, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const { signIn, signUp, isConfigured } = useAuth()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    setBusy(true)
    try {
      if (mode === 'signin') {
        await signIn(email, password)
      } else {
        await signUp(email, password, fullName)
        setInfo('Compte créé. Si la confirmation par e-mail est activée sur votre projet Supabase, vérifiez votre boîte de réception avant de vous connecter.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Une erreur est survenue.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center bg-gray-950 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-600 to-indigo-500 flex items-center justify-center">
            <GraduationCap size={24} className="text-white" />
          </div>
          <h1 className="text-lg font-semibold text-white">Labs guidés — Portail Azure (simulation)</h1>
          <p className="text-xs text-gray-500 text-center">
            Environnement de simulation à but pédagogique.
          </p>
        </div>

        {!isConfigured && (
          <div className="flex items-start gap-2 bg-amber-950/40 border border-amber-700/40 rounded px-3 py-2 mb-4">
            <AlertTriangle size={14} className="text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-200 leading-relaxed">
              Supabase n'est pas configuré (fichier .env vide). La création de compte est indisponible ;
              vous pouvez toutefois explorer le simulateur et les labs en local, sans sauvegarde.
            </p>
          </div>
        )}

        <div className="bg-gray-800/60 border border-gray-700/50 rounded-lg p-5">
          <div className="flex gap-1 mb-4 bg-gray-900/60 rounded p-1">
            <button onClick={() => setMode('signin')}
              className={`flex-1 text-sm py-1.5 rounded transition-colors ${mode === 'signin' ? 'bg-sky-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
              Connexion
            </button>
            <button onClick={() => setMode('signup')}
              className={`flex-1 text-sm py-1.5 rounded transition-colors ${mode === 'signup' ? 'bg-sky-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>
              Inscription
            </button>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs text-gray-400 mb-1">Nom complet</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex : Sara El Amrani" className="w-full text-sm" required />
              </div>
            )}
            <div>
              <label className="block text-xs text-gray-400 mb-1">E-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com" className="w-full text-sm" required />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Mot de passe</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" minLength={6} className="w-full text-sm" required />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}
            {info && <p className="text-xs text-emerald-400">{info}</p>}

            <button type="submit" disabled={busy || !isConfigured}
              className="w-full bg-sky-600 hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2 rounded transition-colors">
              {busy ? 'Veuillez patienter…' : mode === 'signin' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
