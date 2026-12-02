/**
 * Lab 1 (Débutant) : Créer et configurer une machine virtuelle (VM).
 * Pour ajouter un nouveau lab, voir src/labs/index.ts.
 */
import type { Lab } from '../types/lab'

export const vmLab: Lab = {
  id: 'create-vm',
  title: 'Créer et configurer une machine virtuelle',
  description:
    "Apprenez à déployer une VM depuis zéro : choix du nom, du réseau, du groupe de sécurité, puis démarrage/arrêt de la machine.",
  level: 'Débutant',
  durationMinutes: 10,
  startRoute: '/virtual-machines',
  nextLabId: 'vnet-nsg',
  skills: ['Créer une machine virtuelle', 'Configurer un groupe de sécurité réseau (NSG)', 'Gérer le cycle de vie d\'une VM'],
  steps: [
    {
      id: 'open-vm-page',
      title: 'Ouvrir le service Machines virtuelles',
      instruction: "Dans le menu de gauche, cliquez sur « Virtual machines ».",
      why: "Chaque service Azure possède sa propre page de gestion. C'est ici que vous retrouverez toutes vos VM.",
      target: 'nav-virtual-machines',
      hint: "Le lien se trouve dans la barre latérale, sous « All resources ».",
      azureSuccessMessage: 'Navigation réussie. Le service « Virtual machines » est maintenant affiché.',
      azureErrorMessage: "Action incomplète : vous devez d'abord ouvrir le service « Virtual machines » depuis le menu.",
      validate: (ctx) => ctx.pathname === '/virtual-machines',
    },
    {
      id: 'open-wizard',
      title: 'Lancer la création',
      instruction: "Cliquez sur le bouton « Create » en haut de la page.",
      why: "L'assistant de création (wizard) est le point d'entrée pour provisionner n'importe quelle ressource Azure.",
      target: 'vm-create-button',
      hint: "Le bouton bleu « Create » est en haut à droite de la page.",
      azureSuccessMessage: "L'assistant de création de machine virtuelle a été ouvert.",
      azureErrorMessage: 'Impossible de continuer : ouvrez d\'abord l\'assistant via le bouton « Create ».',
      validate: (ctx) => ctx.hasElement('[data-tour="vm-wizard-name"]'),
    },
    {
      id: 'name-vm',
      title: 'Nommer la machine virtuelle',
      instruction: 'Saisissez un nom pour la VM, par exemple "training-vm1".',
      why: "Un nom clair et cohérent facilite la gestion de vos ressources, surtout quand elles se multiplient.",
      target: 'vm-wizard-name',
      hint: 'Cliquez dans le champ « Virtual machine name » et tapez un nom, ex : training-vm1.',
      azureSuccessMessage: 'Validation réussie : le nom de la machine virtuelle est valide.',
      azureErrorMessage: 'La validation a échoué : le champ « Virtual machine name » est requis et ne peut pas être vide.',
      validate: (ctx) => ctx.getValue('[data-tour="vm-wizard-name"]').trim().length > 0,
    },
    {
      id: 'open-networking-tab',
      title: 'Aller dans l\'onglet Réseau',
      instruction: "Cliquez sur l'onglet « Networking » en haut de l'assistant.",
      why: "La configuration réseau détermine comment votre VM communique avec les autres ressources et avec Internet.",
      target: 'vm-wizard-tab-networking',
      hint: "Les onglets sont affichés en haut de la fenêtre : Basics, Disks, Networking, ...",
      azureSuccessMessage: "L'onglet « Networking » est maintenant actif.",
      azureErrorMessage: "Action incomplète : ouvrez l'onglet « Networking » pour continuer la configuration.",
      validate: (ctx) => ctx.hasElement('[data-tour="vm-wizard-networking-tab"]'),
    },
    {
      id: 'set-nsg',
      title: 'Associer un groupe de sécurité réseau (NSG)',
      instruction: 'Dans le champ « NIC security group », saisissez un nom, par exemple "nsg-training-vm1".',
      why: "Un NSG (Network Security Group) filtre le trafic entrant et sortant de la VM. C'est la première ligne de défense réseau.",
      target: 'vm-wizard-nsg',
      hint: 'Tapez un nom de groupe de sécurité dans le dernier champ de l\'onglet Réseau.',
      azureSuccessMessage: 'Le groupe de sécurité réseau a été associé à la carte réseau.',
      azureErrorMessage: 'Avertissement de sécurité : aucun groupe de sécurité réseau (NSG) n\'est associé à cette carte réseau.',
      validate: (ctx) => ctx.getValue('[data-tour="vm-wizard-nsg"]').trim().length > 0,
    },
    {
      id: 'open-review-tab',
      title: 'Vérifier la configuration',
      instruction: "Cliquez sur l'onglet « Review ».",
      why: "Avant de déployer une ressource, il est essentiel de relire son paramétrage pour éviter les erreurs coûteuses.",
      target: 'vm-wizard-tab-review',
      hint: "C'est le dernier onglet, tout à droite.",
      azureSuccessMessage: 'Récapitulatif de configuration affiché.',
      azureErrorMessage: "Action incomplète : ouvrez l'onglet « Review » avant de déployer.",
      validate: (ctx) => ctx.hasElement('[data-tour="vm-wizard-submit"]'),
    },
    {
      id: 'deploy-vm',
      title: 'Déployer la machine virtuelle',
      instruction: 'Cliquez sur « Review + create » pour lancer le déploiement.',
      why: "Le déploiement provisionne réellement la ressource dans votre abonnement (ici, simulé).",
      target: 'vm-wizard-submit',
      hint: 'Le bouton bleu en bas à droite de la fenêtre.',
      azureSuccessMessage: 'Déploiement réussi. La ressource a été créée avec succès.',
      azureErrorMessage: "La création de la ressource a échoué : vérifiez que tous les champs requis sont renseignés.",
      validate: (ctx) =>
        /^\/virtual-machines\/.+/.test(ctx.pathname) && ctx.state.virtualMachines.length > 0,
    },
    {
      id: 'stop-vm',
      title: 'Arrêter la machine virtuelle',
      instruction: 'Sur la page de la VM, cliquez sur le bouton « Stop ».',
      why: "Arrêter une VM inutilisée est une bonne pratique FinOps : cela évite de payer du calcul pour rien.",
      target: 'vm-action-stop',
      hint: 'Le bouton « Stop » se trouve en haut à droite, à côté de « Start » et « Restart ».',
      azureSuccessMessage: 'La machine virtuelle a été arrêtée avec succès.',
      azureErrorMessage: "L'opération n'a pas encore été effectuée : la machine virtuelle est toujours en cours d'exécution.",
      validate: (ctx) => {
        const id = ctx.pathname.split('/virtual-machines/')[1]
        const vm = ctx.state.virtualMachines.find((machine) => machine.id === id)
        return vm?.status === 'Stopped'
      },
    },
  ],
  keyTakeaways: [
    "Une VM se crée via un assistant en plusieurs étapes : Basics, Disks, Networking, Management, Advanced, Tags, Review.",
    "Le groupe de sécurité réseau (NSG) associé à la carte réseau contrôle le trafic autorisé vers la VM.",
    "Arrêter (« Stop ») une VM inutilisée réduit les coûts, sans supprimer la ressource.",
    "Chaque action effectuée dans le portail est tracée (vous pouvez le vérifier dans « Activity log »).",
  ],
}
