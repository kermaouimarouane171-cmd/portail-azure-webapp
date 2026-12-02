/**
 * Export PDF côté client (jsPDF), sans dépendance serveur.
 * Génère un document texte simple à partir du LabReport.
 */
import jsPDF from 'jspdf'
import type { LabReport } from '../services/reportService'
import { SIMULATION_DISCLAIMER } from './simulationDisclaimer'

function fmtDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m} min ${s.toString().padStart(2, '0')} s`
}

export function exportLabReportToPdf(report: LabReport) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const marginX = 48
  let y = 56
  const pageHeight = doc.internal.pageSize.getHeight()
  const pageWidth = doc.internal.pageSize.getWidth()
  const maxWidth = pageWidth - marginX * 2

  function ensureSpace(lines = 1) {
    if (y + lines * 14 > pageHeight - 48) {
      doc.addPage()
      y = 56
    }
  }

  function heading(text: string, size = 14) {
    ensureSpace(2)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(size)
    doc.text(text, marginX, y)
    y += size + 8
    doc.setFont('helvetica', 'normal')
  }

  function paragraph(text: string, size = 10) {
    doc.setFontSize(size)
    // Le typage de jsPDF renvoie `any` ici ; le runtime garantit un `string[]`.
    const lines = doc.splitTextToSize(text, maxWidth) as string[]
    for (const line of lines) {
      ensureSpace()
      doc.text(line, marginX, y)
      y += size + 4
    }
  }

  heading('Rapport de lab guidé', 18)
  paragraph(SIMULATION_DISCLAIMER, 8)
  y += 6

  heading(report.lab.title, 13)
  paragraph(`Niveau : ${report.lab.level}`)
  paragraph(`Généré le : ${new Date(report.generatedAt).toLocaleString('fr-FR')}`)
  paragraph(`Durée totale : ${fmtDuration(report.totalDurationSeconds)}`)
  paragraph(`Score : ${report.score}/100`)
  paragraph(`Étapes réussies : ${report.stepsSucceeded} / ${report.steps.length}   ·   Étapes échouées : ${report.stepsFailed}`)
  y += 6

  heading('Détail étape par étape', 13)
  for (const step of report.steps) {
    ensureSpace(4)
    paragraph(`${step.stepNumber}. ${step.title} — ${step.isCorrect ? 'Réussie' : 'Non atteinte / échouée'} (${step.attempts} tentative(s))`, 10)
    paragraph(`   Message : ${step.azureMessage}`, 9)
    y += 2
  }
  y += 4

  heading('Points forts', 13)
  if (report.strengths.length === 0) {
    paragraph('Aucune étape réussie du premier coup pour ce lab.')
  } else {
    for (const s of report.strengths) paragraph(`• ${s}`)
  }
  y += 4

  heading('Erreurs récurrentes', 13)
  if (report.recurringMistakes.length === 0) {
    paragraph('Aucune erreur récurrente : bravo !')
  } else {
    for (const m of report.recurringMistakes) paragraph(`• ${m}`)
  }
  y += 4

  heading('Compétences validées', 13)
  if (report.skillsValidated.length === 0) {
    paragraph('Lab non terminé : aucune compétence validée pour le moment.')
  } else {
    for (const skill of report.skillsValidated) paragraph(`✓ ${skill}`)
  }

  doc.save(`rapport-${report.lab.id}.pdf`)
}
