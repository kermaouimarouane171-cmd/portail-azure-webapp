import { useEffect, useState } from 'react'

interface Rect {
  top: number
  left: number
  width: number
  height: number
}

function measureRect(target: string | undefined): Rect | null {
  if (!target) return null
  const el = document.querySelector(`[data-tour="${target}"]`)
  if (!el) return null
  const box = el.getBoundingClientRect()
  return { top: box.top, left: box.left, width: box.width, height: box.height }
}

/**
 * Overlay qui assombrit l'interface et découpe un halo lumineux autour de
 * l'élément data-tour ciblé par l'étape courante du lab.
 */
export function LabHighlight({ target }: { target?: string }) {
  // Initialisation paresseuse : la première mesure a lieu pendant le rendu
  // (pur), pas dans un effet — seules les mesures de suivi (scroll/resize/
  // polling) déclenchent un setState depuis un effet.
  const [rect, setRect] = useState<Rect | null>(() => measureRect(target))

  useEffect(() => {
    function onChange() {
      setRect(measureRect(target))
    }

    // Re-mesure immédiatement quand `target` change (la valeur de l'état initial
    // ne suit que le tout premier rendu) ; différé au micro-tâche suivante pour
    // rester hors de la phase de commit synchrone de l'effet.
    queueMicrotask(onChange)

    if (!target) return

    const interval = setInterval(onChange, 300)
    window.addEventListener('scroll', onChange, true)
    window.addEventListener('resize', onChange)
    return () => {
      clearInterval(interval)
      window.removeEventListener('scroll', onChange, true)
      window.removeEventListener('resize', onChange)
    }
  }, [target])

  if (!rect) return null

  const pad = 6

  return (
    <div className="fixed inset-0 z-[45] pointer-events-none transition-opacity">
      <div
        className="absolute rounded-md border-2 border-sky-400 transition-all duration-200"
        style={{
          top: rect.top - pad,
          left: rect.left - pad,
          width: rect.width + pad * 2,
          height: rect.height + pad * 2,
          boxShadow: '0 0 0 9999px rgba(3, 7, 18, 0.72), 0 0 24px 4px rgba(56, 189, 248, 0.55)',
        }}
      />
      <div
        className="absolute rounded-md border-2 border-sky-300 animate-ping opacity-60"
        style={{
          top: rect.top - pad,
          left: rect.left - pad,
          width: rect.width + pad * 2,
          height: rect.height + pad * 2,
        }}
      />
    </div>
  )
}
