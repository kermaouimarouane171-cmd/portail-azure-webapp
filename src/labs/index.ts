/**
 * Registre central des Labs guidés.
 *
 * Pour ajouter un nouveau lab :
 *  1. Créez un fichier src/labs/monLab.ts qui exporte un objet `Lab`
 *     (voir vmLab.ts pour un exemple complet, avec target/validate/hint
 *     par étape).
 *  2. Ajoutez les attributs `data-tour="..."` sur les éléments d'interface
 *     que vos étapes ciblent (boutons, champs, onglets...).
 *  3. Importez votre lab ci-dessous et ajoutez-le au tableau `labs`.
 * Le moteur (LabContext + LabRunner) n'a besoin d'aucune autre modification.
 */
import type { Lab } from '../types/lab'
import { vmLab } from './vmLab'
import { vnetNsgLab } from './vnetNsgLab'

export const labs: Lab[] = [vmLab, vnetNsgLab]

export function getLabById(id: string): Lab | undefined {
  return labs.find((lab) => lab.id === id)
}
