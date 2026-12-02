/**
 * Système de journalisation centralisé.
 *
 * Pourquoi un logger custom ?
 * - En production, `console.error` est exposé aux utilisateurs via la console
 *   du navigateur et pollue leurs DevTools.
 * - On veut pouvoir rediriger les erreurs vers un service (Sentry, etc.)
 *   sans devoir chasser les `console.error` dans tout le code.
 * - Les logs sont taggés par module pour faciliter le filtrage.
 *
 * Pour brancher Sentry/Datadog plus tard, il suffira d'ajouter la branche
 * correspondante dans `forward()`.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogPayload {
  level: LogLevel
  module: string
  message: string
  error?: unknown
}

function forward(payload: LogPayload) {
  // En dev, on garde la sortie console pour le confort de debug.
  if (import.meta.env.DEV) {
    const tag = `[${payload.module}]`
    switch (payload.level) {
      case 'debug':
        // eslint-disable-next-line no-console
        console.debug(tag, payload.message, payload.error ?? '')
        break
      case 'info':
        // eslint-disable-next-line no-console
        console.info(tag, payload.message, payload.error ?? '')
        break
      case 'warn':
        // eslint-disable-next-line no-console
        console.warn(tag, payload.message, payload.error ?? '')
        break
      case 'error':
        // eslint-disable-next-line no-console
        console.error(tag, payload.message, payload.error ?? '')
        break
    }
    return
  }

  // En prod : no-op pour l'instant.
  // TODO: brancher Sentry.captureException(payload.error) ici.
}

function createLogger(module: string) {
  return {
    debug: (message: string, error?: unknown) => forward({ level: 'debug', module, message, error }),
    info: (message: string, error?: unknown) => forward({ level: 'info', module, message, error }),
    warn: (message: string, error?: unknown) => forward({ level: 'warn', module, message, error }),
    error: (message: string, error?: unknown) => forward({ level: 'error', module, message, error }),
  }
}

export type Logger = ReturnType<typeof createLogger>
export { createLogger }
