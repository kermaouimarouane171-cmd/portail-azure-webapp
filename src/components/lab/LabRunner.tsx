import { useLab } from '../../context/LabContext'
import { LabHighlight } from './LabHighlight'
import { LabStepPanel } from './LabStepPanel'
import { LabCompletionScreen } from './LabCompletionScreen'

/** Point d'entrée global du moteur de walkthrough, monté une fois dans App. */
export function LabRunner() {
  const { activeLab, activeStepIndex, isLabComplete } = useLab()

  if (!activeLab) return null

  if (isLabComplete) return <LabCompletionScreen />

  const step = activeLab.steps[activeStepIndex]

  return (
    <>
      <LabHighlight target={step?.target} />
      <LabStepPanel />
    </>
  )
}
