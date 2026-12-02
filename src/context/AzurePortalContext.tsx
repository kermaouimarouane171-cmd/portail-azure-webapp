import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  getInitialSimulatorState,
  getResourceRoute,
  serviceCatalog,
  type AlertRule,
  type AppService,
  type CosmosAccount,
  type DiagnosticSettings,
  type DnsZone,
  type EntraGroup,
  type EntraUser,
  type KeyValueTag,
  type KeyVault,
  type NotificationTone,
  type OpenSourceDatabase,
  type PrincipalType,
  type PublicIpAddress,
  type ResourceGroup,
  type RoleName,
  type SearchFilters,
  type SearchResult,
  type SimulatorState,
  type SqlDatabase,
  type StorageAccount,
  type VirtualMachine,
  type VirtualNetwork,
  type VmStatus,
  type VmWizardState,
} from '../lib/simulator'

const STORAGE_KEY = 'azure-portal-simulator:v1'
const ACTIVE_USER = 'Azure Trainee'

function normalizeTags(tags?: KeyValueTag[]) {
  return (tags ?? []).filter((tag) => tag.key.trim() && tag.value.trim())
}

type SearchableResource =
  | ResourceGroup
  | VirtualMachine
  | StorageAccount
  | VirtualNetwork
  | AppService
  | PublicIpAddress
  | DnsZone
  | SqlDatabase
  | CosmosAccount
  | OpenSourceDatabase
  | EntraUser
  | EntraGroup
  | KeyVault
  | AlertRule

interface AzurePortalContextValue {
  state: SimulatorState
  serviceCatalog: typeof serviceCatalog
  allResources: SearchResult[]
  recentResources: SearchResult[]
  unreadNotifications: number
  searchResources: (query: string, filters: SearchFilters) => SearchResult[]
  emitNotification: (severity: NotificationTone, title: string, message: string) => void
  toggleFavorite: (id: string) => void
  markNotificationRead: (id: string) => void
  removeNotification: (id: string) => void
  dismissToast: (id: string) => void
  createResourceGroup: (input: {
    name: string
    subscription: string
    location: string
    tags?: KeyValueTag[]
  }) => string
  createVirtualMachine: (input: VmWizardState) => string
  updateVirtualMachineStatus: (id: string, status: VmStatus) => void
  restartVirtualMachine: (id: string) => void
  deleteVirtualMachine: (id: string) => void
  createStorageAccount: (input: {
    name: string
    resourceGroup: string
    location: string
    performance: 'Standard' | 'Premium'
    redundancy: 'LRS' | 'GRS' | 'ZRS'
    tags?: KeyValueTag[]
  }) => string
  addStorageContainer: (storageId: string, name: string) => void
  uploadBlob: (storageId: string, containerId: string, fileName: string) => void
  createVirtualNetwork: (input: {
    name: string
    resourceGroup: string
    location: string
    addressSpace: string
    subnets: { name: string; addressRange: string }[]
    tags?: KeyValueTag[]
  }) => string
  createAppService: (input: {
    name: string
    subscription: string
    resourceGroup: string
    publish: 'Code' | 'Container'
    runtime: string
    location: string
    appServicePlan: string
    tags?: KeyValueTag[]
  }) => string
  createPublicIp: (input: {
    name: string
    resourceGroup: string
    location: string
    sku: 'Basic' | 'Standard'
    assignment: 'Static' | 'Dynamic'
    tags?: KeyValueTag[]
  }) => string
  createDnsZone: (input: {
    domain: string
    resourceGroup: string
    location: string
    tags?: KeyValueTag[]
  }) => string
  addDnsRecord: (zoneId: string, input: {
    name: string
    recordType: 'A' | 'CNAME' | 'TXT'
    value: string
    ttl: number
  }) => void
  createSqlDatabase: (input: {
    name: string
    resourceGroup: string
    location: string
    serverName: string
    adminLogin: string
    password: string
    computeStorage: string
    backupRedundancy: string
    tags?: KeyValueTag[]
  }) => string
  createCosmosAccount: (input: {
    name: string
    resourceGroup: string
    location: string
    api: 'Core SQL' | 'MongoDB' | 'Cassandra'
    capacityMode: 'Provisioned' | 'Serverless'
    tags?: KeyValueTag[]
  }) => string
  addCosmosExplorerNode: (accountId: string, databaseName: string, containerName: string) => void
  createOpenSourceDatabase: (input: {
    name: string
    resourceGroup: string
    location: string
    engine: 'PostgreSQL Flexible Server' | 'MySQL Flexible Server'
    computeTier: string
    backupRetention: number
    highAvailability: boolean
    tags?: KeyValueTag[]
  }) => string
  createUser: (input: { name: string; username: string; role: string }) => string
  createGroup: (input: { name: string; description: string }) => string
  createRoleAssignment: (input: {
    resourceId: string
    resourceName: string
    resourceType: string
    principalName: string
    principalType: PrincipalType
    role: RoleName
  }) => void
  createKeyVault: (input: {
    name: string
    resourceGroup: string
    location: string
    pricingTier: 'Standard' | 'Premium'
    tags?: KeyValueTag[]
  }) => string
  addSecret: (vaultId: string, input: { name: string; value: string }) => void
  createAlert: (input: {
    name: string
    resourceName: string
    condition: string
    actionGroup: string
    severity: 'Sev1' | 'Sev2' | 'Sev3'
  }) => string
  createBudget: (input: {
    name: string
    amount: number
    scope: string
  }) => string
  setDiagnostics: (resourceId: string, next: Partial<DiagnosticSettings>) => void
  setTutorialEnabled: (enabled: boolean) => void
  setActiveTutorialTask: (taskId: string) => void
}

const AzurePortalContext = createContext<AzurePortalContextValue | null>(null)

function createId(prefix: string) {
  const unique =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)

  return `${prefix}-${unique}`
}

function normalizeRegion(region: string) {
  return region.toLowerCase().replace(/\s+/g, '')
}

function generatePublicIpAddress(seed: number) {
  return `${20 + (seed % 34)}.${40 + (seed % 120)}.${12 + (seed % 180)}.${8 + (seed % 220)}`
}

function generatePrivateIp(seed: number) {
  return `10.${20 + (seed % 30)}.${1 + (seed % 10)}.${4 + (seed % 200)}`
}

function getResourceCollections(state: SimulatorState) {
  return [
    state.resourceGroups,
    state.virtualMachines,
    state.storageAccounts,
    state.virtualNetworks,
    state.appServices,
    state.publicIps,
    state.dnsZones,
    state.sqlDatabases,
    state.cosmosAccounts,
    state.openSourceDatabases,
    state.users,
    state.groups,
    state.appRegistrations,
    state.keyVaults,
    state.alerts,
    state.budgets,
    state.invoices,
  ]
}

function touchResource(state: SimulatorState, resourceId: string) {
  const nextTimestamp = new Date().toISOString()

  for (const collection of getResourceCollections(state)) {
    const resource = collection.find((item) => item.id === resourceId)

    if (resource) {
      resource.updatedAt = nextTimestamp
      return resource
    }
  }

  return undefined
}

function findResourceByName(state: SimulatorState, resourceName: string) {
  for (const collection of getResourceCollections(state)) {
    const resource = collection.find((item) => item.name === resourceName)

    if (resource) {
      return resource
    }
  }

  return undefined
}

function pushNotification(
  state: SimulatorState,
  severity: NotificationTone,
  title: string,
  message: string,
) {
  const notificationId = createId('notif')

  state.notifications.unshift({
    id: notificationId,
    title,
    message,
    severity,
    createdAt: new Date().toISOString(),
    read: false,
  })

  state.toasts.unshift({
    id: createId('toast'),
    title,
    message,
    severity,
  })

  state.notifications = state.notifications.slice(0, 30)
  state.toasts = state.toasts.slice(0, 6)
}

function pushActivity(
  state: SimulatorState,
  input: {
    action: string
    resourceId?: string
    resourceName: string
    resourceType: string
    severity: NotificationTone
    details: string
  },
) {
  state.activityLog.unshift({
    id: createId('activity'),
    action: input.action,
    resourceId: input.resourceId,
    resourceName: input.resourceName,
    resourceType: input.resourceType,
    user: ACTIVE_USER,
    createdAt: new Date().toISOString(),
    severity: input.severity,
    details: input.details,
  })

  state.activityLog = state.activityLog.slice(0, 200)
}

function syncTutorialState(state: SimulatorState) {
  const kvShared = state.keyVaults.find((vault) => vault.name === 'kv-shared-sec')

  const completionMap: Record<string, boolean> = {
    'tutorial-rg': state.resourceGroups.some(
      (group) => group.name === 'training-rg-eastus' && group.location === 'East US',
    ),
    'tutorial-vm': state.virtualMachines.some(
      (machine) => machine.name === 'training-vm1' && machine.location === 'East US',
    ),
    'tutorial-storage': state.storageAccounts.some(
      (account) =>
        account.name === 'sttrainingassets' &&
        account.location === 'East US' &&
        account.performance === 'Standard' &&
        account.redundancy === 'LRS',
    ),
    'tutorial-rbac': state.roleAssignments.some(
      (assignment) =>
        assignment.principalName === 'Omar Hasan' && assignment.role === 'Contributor',
    ),
    'tutorial-alert': state.alerts.some((alert) => alert.condition.includes('CPU > 80%')),
    'tutorial-secret': Boolean(
      kvShared?.secrets.some((secret) => secret.name === 'lab-password'),
    ),
  }

  state.tutorial.tasks = state.tutorial.tasks.map((task) => ({
    ...task,
    completed: completionMap[task.id] ?? task.completed,
  }))

  state.tutorial.points = state.tutorial.tasks
    .filter((task) => task.completed)
    .reduce((total, task) => total + task.points, 0)

  const activeTaskStillOpen = state.tutorial.tasks.some(
    (task) => task.id === state.tutorial.activeTaskId && !task.completed,
  )

  if (!activeTaskStillOpen) {
    state.tutorial.activeTaskId =
      state.tutorial.tasks.find((task) => !task.completed)?.id ?? state.tutorial.tasks[0]?.id ?? ''
  }
}

function buildSearchIndex(state: SimulatorState) {
  const resources: SearchableResource[] = [
    ...state.resourceGroups,
    ...state.virtualMachines,
    ...state.storageAccounts,
    ...state.virtualNetworks,
    ...state.appServices,
    ...state.publicIps,
    ...state.dnsZones,
    ...state.sqlDatabases,
    ...state.cosmosAccounts,
    ...state.openSourceDatabases,
    ...state.users,
    ...state.groups,
    ...state.keyVaults,
    ...state.alerts,
  ]

  return resources
    .map<SearchResult>((resource) => ({
      id: resource.id,
      name: resource.name,
      type: resource.type,
      location: resource.location,
      route: getResourceRoute(resource.type, resource.id),
      updatedAt: resource.updatedAt,
      resourceGroup: resource.resourceGroup,
      status: resource.status,
    }))
    .sort(
      (left, right) =>
        new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
    )
}

function loadInitialState() {
  const seed = getInitialSimulatorState()

  if (typeof window === 'undefined') {
    syncTutorialState(seed)
    return seed
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      syncTutorialState(seed)
      return seed
    }

    const parsed = JSON.parse(raw) as Partial<SimulatorState>

    const merged: SimulatorState = {
      ...seed,
      ...parsed,
      tutorial: {
        ...seed.tutorial,
        ...parsed.tutorial,
        tasks: seed.tutorial.tasks.map((task) => ({
          ...task,
          ...parsed.tutorial?.tasks?.find((candidate) => candidate.id === task.id),
        })),
      },
    }

    syncTutorialState(merged)
    return merged
  } catch {
    syncTutorialState(seed)
    return seed
  }
}

export function AzurePortalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SimulatorState>(() => loadInitialState())

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const updateState = (mutate: (draft: SimulatorState) => void) => {
    setState((previousState) => {
      const draft = structuredClone(previousState)
      mutate(draft)
      syncTutorialState(draft)
      return draft
    })
  }

  const emitNotification = (
    severity: NotificationTone,
    title: string,
    message: string,
  ) => {
    updateState((draft) => {
      pushNotification(draft, severity, title, message)
    })
  }

  const toggleFavorite = (id: string) => {
    updateState((draft) => {
      const nextFavorites = draft.favoriteIds.includes(id)
        ? draft.favoriteIds.filter((favoriteId) => favoriteId !== id)
        : [id, ...draft.favoriteIds]

      draft.favoriteIds = nextFavorites
    })
  }

  const markNotificationRead = (id: string) => {
    updateState((draft) => {
      const notification = draft.notifications.find((item) => item.id === id)

      if (notification) {
        notification.read = true
      }
    })
  }

  const removeNotification = (id: string) => {
    updateState((draft) => {
      draft.notifications = draft.notifications.filter((item) => item.id !== id)
    })
  }

  const dismissToast = (id: string) => {
    updateState((draft) => {
      draft.toasts = draft.toasts.filter((toast) => toast.id !== id)
    })
  }

  const createResourceGroup = (input: {
    name: string
    subscription: string
    location: string
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('rg')

    updateState((draft) => {
      draft.resourceGroups.unshift({
        id: createdId,
        name: input.name,
        type: 'Resource Group',
        location: input.location,
        subscription: input.subscription,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'Succeeded',
        tags: normalizeTags(input.tags),
      })

      pushNotification(
        draft,
        'success',
        'Resource group created',
        `${input.name} is now available in ${input.location}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Resource Group',
        severity: 'success',
        details: `Resource group created in ${input.location}.`,
      })
    })

    return createdId
  }

  const createVirtualMachine = (input: VmWizardState) => {
    const createdId = createId('vm')

    updateState((draft) => {
      const seed = draft.virtualMachines.length + draft.publicIps.length + 1
      const regionToken = normalizeRegion(input.basics.region)
      const existingPublicIp = draft.publicIps.find(
        (address) => address.name === input.networking.publicIp && !address.linkedVmId,
      )

      let publicIpName = 'Not assigned'
      let publicIpValue = 'None'

      if (existingPublicIp) {
        publicIpName = existingPublicIp.name
        publicIpValue = existingPublicIp.ipAddress
        existingPublicIp.linkedVmId = createdId
        existingPublicIp.updatedAt = new Date().toISOString()
      } else if (input.networking.publicIp === 'Create new' || input.networking.publicIp.trim()) {
        publicIpName = input.networking.publicIp === 'Create new' ? `pip-${input.basics.name}` : input.networking.publicIp
        publicIpValue = generatePublicIpAddress(seed)

        draft.publicIps.unshift({
          id: createId('pip'),
          name: publicIpName,
          type: 'Public IP Address',
          location: input.basics.region,
          subscription: input.basics.subscription,
          resourceGroup: input.basics.resourceGroup,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          tags: [],
          ipAddress: publicIpValue,
          assignment: 'Static',
          sku: 'Standard',
          linkedVmId: createdId,
        })
      }

      const virtualMachine: VirtualMachine = {
        id: createdId,
        name: input.basics.name,
        type: 'Virtual Machine',
        location: input.basics.region,
        subscription: input.basics.subscription,
        resourceGroup: input.basics.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'Running',
        tags: input.tags.filter((tag) => tag.key && tag.value),
        vmSize: input.basics.size,
        operatingSystem: input.basics.image.includes('Windows') ? 'Windows' : 'Linux',
        publicIpName,
        publicIp: publicIpValue,
        privateIp: generatePrivateIp(seed),
        dnsName: `${input.basics.name}.${regionToken}.cloudapp.azure.com`,
        availability: input.basics.availability,
        image: input.basics.image,
        diskType: input.disks.osDiskType,
        encryption: input.disks.encryption,
        virtualNetwork: input.networking.virtualNetwork,
        subnet: input.networking.subnet,
        securityGroup: input.networking.nicSecurityGroup,
        monitoring: input.management.monitoring,
        backup: input.management.backup,
        autoShutdown: input.management.autoShutdown,
        extensions: input.advanced.extensions
          .split(',')
          .map((entry) => entry.trim())
          .filter(Boolean),
        cloudInit: input.advanced.cloudInit,
      }

      draft.virtualMachines.unshift(virtualMachine)

      const linkedVnet = draft.virtualNetworks.find(
        (network) => network.name === input.networking.virtualNetwork,
      )

      if (linkedVnet && !linkedVnet.connectedDevices.includes(input.basics.name)) {
        linkedVnet.connectedDevices.unshift(input.basics.name)
        linkedVnet.updatedAt = new Date().toISOString()
      }

      const group = draft.resourceGroups.find(
        (resourceGroup) => resourceGroup.name === input.basics.resourceGroup,
      )

      if (group) {
        group.updatedAt = new Date().toISOString()
      }

      pushNotification(
        draft,
        'success',
        `${input.basics.vmType} created`,
        `${input.basics.name} is running and ready for practice tasks.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.basics.name,
        resourceType: 'Virtual Machine',
        severity: 'success',
        details: `${input.basics.vmType} deployed in ${input.basics.region} with ${input.basics.size}.`,
      })
    })

    return createdId
  }

  const updateVirtualMachineStatus = (id: string, status: VmStatus) => {
    updateState((draft) => {
      const virtualMachine = draft.virtualMachines.find((machine) => machine.id === id)

      if (!virtualMachine) {
        return
      }

      virtualMachine.status = status
      virtualMachine.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        status === 'Running' ? 'success' : 'warning',
        `VM ${status.toLowerCase()}`,
        `${virtualMachine.name} is now ${status.toLowerCase()}.`,
      )
      pushActivity(draft, {
        action: status === 'Running' ? 'Start' : 'Stop',
        resourceId: virtualMachine.id,
        resourceName: virtualMachine.name,
        resourceType: 'Virtual Machine',
        severity: status === 'Running' ? 'success' : 'warning',
        details: `Virtual machine state changed to ${status}.`,
      })
    })
  }

  const restartVirtualMachine = (id: string) => {
    updateState((draft) => {
      const virtualMachine = draft.virtualMachines.find((machine) => machine.id === id)

      if (!virtualMachine) {
        return
      }

      virtualMachine.status = 'Running'
      virtualMachine.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'info',
        'Virtual machine restarted',
        `${virtualMachine.name} restarted successfully.`,
      )
      pushActivity(draft, {
        action: 'Restart',
        resourceId: virtualMachine.id,
        resourceName: virtualMachine.name,
        resourceType: 'Virtual Machine',
        severity: 'info',
        details: 'Restart action completed from the simulator control plane.',
      })
    })
  }

  const deleteVirtualMachine = (id: string) => {
    updateState((draft) => {
      const virtualMachine = draft.virtualMachines.find((machine) => machine.id === id)

      if (!virtualMachine) {
        return
      }

      draft.virtualMachines = draft.virtualMachines.filter((machine) => machine.id !== id)
      draft.favoriteIds = draft.favoriteIds.filter((favoriteId) => favoriteId !== id)

      draft.publicIps = draft.publicIps.map((address) =>
        address.linkedVmId === id
          ? { ...address, linkedVmId: undefined, updatedAt: new Date().toISOString() }
          : address,
      )

      draft.virtualNetworks = draft.virtualNetworks.map((network) => ({
        ...network,
        connectedDevices: network.connectedDevices.filter(
          (device) => device !== virtualMachine.name,
        ),
      }))

      pushNotification(
        draft,
        'error',
        'Virtual machine deleted',
        `${virtualMachine.name} was removed from the training subscription.`,
      )
      pushActivity(draft, {
        action: 'Delete',
        resourceId: id,
        resourceName: virtualMachine.name,
        resourceType: 'Virtual Machine',
        severity: 'error',
        details: 'Resource deletion simulated successfully.',
      })
    })
  }

  const createStorageAccount = (input: {
    name: string
    resourceGroup: string
    location: string
    performance: 'Standard' | 'Premium'
    redundancy: 'LRS' | 'GRS' | 'ZRS'
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('storage')

    updateState((draft) => {
      draft.storageAccounts.unshift({
        id: createdId,
        name: input.name,
        type: 'Storage Account',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        performance: input.performance,
        redundancy: input.redundancy,
        containers: [],
        fileShares: ['samples'],
        queues: ['jobs'],
        tables: ['metadata'],
      })

      pushNotification(
        draft,
        'success',
        'Storage account created',
        `${input.name} is ready with ${input.performance} / ${input.redundancy}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Storage Account',
        severity: 'success',
        details: `Storage account created in ${input.location}.`,
      })
    })

    return createdId
  }

  const addStorageContainer = (storageId: string, name: string) => {
    updateState((draft) => {
      const storage = draft.storageAccounts.find((account) => account.id === storageId)

      if (!storage) {
        return
      }

      storage.containers.unshift({
        id: createId('container'),
        name,
        accessLevel: 'Private',
        fileCount: 0,
      })
      storage.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'success',
        'Container created',
        `${name} was added to ${storage.name}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: storageId,
        resourceName: storage.name,
        resourceType: 'Storage Account',
        severity: 'success',
        details: `Container ${name} created inside the storage account.`,
      })
    })
  }

  const uploadBlob = (storageId: string, containerId: string, fileName: string) => {
    updateState((draft) => {
      const storage = draft.storageAccounts.find((account) => account.id === storageId)
      const container = storage?.containers.find((item) => item.id === containerId)

      if (!storage || !container) {
        return
      }

      container.fileCount += 1
      container.lastUpload = new Date().toISOString()
      storage.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'info',
        'Sample file uploaded',
        `${fileName} was uploaded to ${container.name}.`,
      )
      pushActivity(draft, {
        action: 'Update',
        resourceId: storage.id,
        resourceName: storage.name,
        resourceType: 'Storage Account',
        severity: 'info',
        details: `${fileName} uploaded into container ${container.name}.`,
      })
    })
  }

  const createVirtualNetwork = (input: {
    name: string
    resourceGroup: string
    location: string
    addressSpace: string
    subnets: { name: string; addressRange: string }[]
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('vnet')

    updateState((draft) => {
      draft.virtualNetworks.unshift({
        id: createdId,
        name: input.name,
        type: 'Virtual Network',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        addressSpace: input.addressSpace,
        subnets: input.subnets.map((subnet) => ({
          id: createId('subnet'),
          name: subnet.name,
          addressRange: subnet.addressRange,
        })),
        peerings: [],
        connectedDevices: [],
      })

      pushNotification(
        draft,
        'success',
        'Virtual network created',
        `${input.name} now exposes ${input.subnets.length} subnet(s).`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Virtual Network',
        severity: 'success',
        details: `VNet created with address space ${input.addressSpace}.`,
      })
    })

    return createdId
  }

  const createAppService = (input: {
    name: string
    subscription: string
    resourceGroup: string
    publish: 'Code' | 'Container'
    runtime: string
    location: string
    appServicePlan: string
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('appsvc')

    updateState((draft) => {
      draft.appServices.unshift({
        id: createdId,
        name: input.name,
        type: 'App Service',
        location: input.location,
        subscription: input.subscription,
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        status: 'Running',
        publish: input.publish,
        runtime: input.runtime,
        appServicePlan: input.appServicePlan,
        url: `https://${input.name}.azurewebsites.net`,
        deploymentSource: 'GitHub',
        deployments: [
          {
            id: createId('deploy'),
            environment: 'production',
            source: input.publish === 'Code' ? 'main' : 'registry.azurecr.io/app:latest',
            status: 'Succeeded',
            startedAt: new Date().toISOString(),
          },
        ],
      })

      pushNotification(
        draft,
        'success',
        'App Service created',
        `${input.name} is available at https://${input.name}.azurewebsites.net.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'App Service',
        severity: 'success',
        details: `App Service created using ${input.publish} deployment.`,
      })
    })

    return createdId
  }

  const createPublicIp = (input: {
    name: string
    resourceGroup: string
    location: string
    sku: 'Basic' | 'Standard'
    assignment: 'Static' | 'Dynamic'
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('pip')

    updateState((draft) => {
      draft.publicIps.unshift({
        id: createdId,
        name: input.name,
        type: 'Public IP Address',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        ipAddress: generatePublicIpAddress(draft.publicIps.length + 1),
        assignment: input.assignment,
        sku: input.sku,
      })

      pushNotification(
        draft,
        'success',
        'Public IP created',
        `${input.name} is ready for endpoint assignments.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Public IP Address',
        severity: 'success',
        details: `Public IP with ${input.assignment} assignment created.`,
      })
    })

    return createdId
  }

  const createDnsZone = (input: {
    domain: string
    resourceGroup: string
    location: string
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('dns')

    updateState((draft) => {
      draft.dnsZones.unshift({
        id: createdId,
        name: input.domain,
        type: 'DNS Zone',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        domain: input.domain,
        recordSets: [],
      })

      pushNotification(
        draft,
        'success',
        'DNS zone created',
        `${input.domain} is ready for record set management.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.domain,
        resourceType: 'DNS Zone',
        severity: 'success',
        details: 'DNS zone created in the simulator networking plane.',
      })
    })

    return createdId
  }

  const addDnsRecord = (
    zoneId: string,
    input: { name: string; recordType: 'A' | 'CNAME' | 'TXT'; value: string; ttl: number },
  ) => {
    updateState((draft) => {
      const zone = draft.dnsZones.find((item) => item.id === zoneId)

      if (!zone) {
        return
      }

      zone.recordSets.unshift({
        id: createId('record'),
        name: input.name,
        recordType: input.recordType,
        value: input.value,
        ttl: input.ttl,
      })
      zone.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'success',
        'Record set added',
        `${input.name}.${zone.domain} now points to ${input.value}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: zoneId,
        resourceName: zone.domain,
        resourceType: 'DNS Zone',
        severity: 'success',
        details: `${input.recordType} record ${input.name} added with TTL ${input.ttl}.`,
      })
    })
  }

  const createSqlDatabase = (input: {
    name: string
    resourceGroup: string
    location: string
    serverName: string
    adminLogin: string
    password: string
    computeStorage: string
    backupRedundancy: string
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('sql')

    updateState((draft) => {
      draft.sqlDatabases.unshift({
        id: createdId,
        name: input.name,
        type: 'SQL Database',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        serverName: input.serverName,
        adminLogin: input.adminLogin,
        password: input.password,
        computeStorage: input.computeStorage,
        backupRedundancy: input.backupRedundancy,
        connectionString: `Server=tcp:${input.serverName}.database.windows.net,1433;Initial Catalog=${input.name};Persist Security Info=False;`,
      })

      pushNotification(
        draft,
        'success',
        'SQL database created',
        `${input.name} is ready for query editor practice.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'SQL Database',
        severity: 'success',
        details: `SQL database provisioned on server ${input.serverName}.`,
      })
    })

    return createdId
  }

  const createCosmosAccount = (input: {
    name: string
    resourceGroup: string
    location: string
    api: 'Core SQL' | 'MongoDB' | 'Cassandra'
    capacityMode: 'Provisioned' | 'Serverless'
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('cosmos')

    updateState((draft) => {
      draft.cosmosAccounts.unshift({
        id: createdId,
        name: input.name,
        type: 'Cosmos DB Account',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        api: input.api,
        capacityMode: input.capacityMode,
        endpoint: `https://${input.name}.documents.azure.com:443/`,
        connectionString: `AccountEndpoint=https://${input.name}.documents.azure.com:443/;AccountKey=simulated-key;`,
        explorer: [],
        sampleDocument: JSON.stringify(
          {
            id: `${input.name}-sample`,
            api: input.api,
            location: input.location,
          },
          null,
          2,
        ),
      })

      pushNotification(
        draft,
        'success',
        'Cosmos DB account created',
        `${input.name} is ready for the Data Explorer experience.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Cosmos DB Account',
        severity: 'success',
        details: `Cosmos DB account created with ${input.api} API.`,
      })
    })

    return createdId
  }

  const addCosmosExplorerNode = (
    accountId: string,
    databaseName: string,
    containerName: string,
  ) => {
    updateState((draft) => {
      const account = draft.cosmosAccounts.find((item) => item.id === accountId)

      if (!account) {
        return
      }

      const existingDatabase = account.explorer.find(
        (database) => database.name === databaseName,
      )

      if (existingDatabase) {
        existingDatabase.containers = Array.from(
          new Set([containerName, ...existingDatabase.containers]),
        )
      } else {
        account.explorer.unshift({
          id: createId('cosmosdb'),
          name: databaseName,
          containers: [containerName],
        })
      }

      account.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'success',
        'Data Explorer updated',
        `${databaseName}/${containerName} is available in ${account.name}.`,
      )
      pushActivity(draft, {
        action: 'Update',
        resourceId: accountId,
        resourceName: account.name,
        resourceType: 'Cosmos DB Account',
        severity: 'success',
        details: `Data Explorer updated with database ${databaseName}.`,
      })
    })
  }

  const createOpenSourceDatabase = (input: {
    name: string
    resourceGroup: string
    location: string
    engine: 'PostgreSQL Flexible Server' | 'MySQL Flexible Server'
    computeTier: string
    backupRetention: number
    highAvailability: boolean
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('ossdb')

    updateState((draft) => {
      const protocol = input.engine.includes('PostgreSQL') ? 'postgresql' : 'mysql'
      const port = input.engine.includes('PostgreSQL') ? '5432' : '3306'

      draft.openSourceDatabases.unshift({
        id: createdId,
        name: input.name,
        type: input.engine,
        engine: input.engine,
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        computeTier: input.computeTier,
        backupRetention: input.backupRetention,
        highAvailability: input.highAvailability,
        connectionString: `${protocol}://admin@${input.name}.${protocol.includes('postgres') ? 'postgres' : 'mysql'}.database.azure.com:${port}/${input.name}`,
      })

      pushNotification(
        draft,
        'success',
        'Flexible server created',
        `${input.name} is ready with ${input.computeTier}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: input.engine,
        severity: 'success',
        details: `Open-source database created with HA ${input.highAvailability ? 'enabled' : 'disabled'}.`,
      })
    })

    return createdId
  }

  const createUser = (input: { name: string; username: string; role: string }) => {
    const createdId = createId('user')

    updateState((draft) => {
      draft.users.unshift({
        id: createdId,
        name: input.name,
        type: 'User',
        location: 'Global',
        subscription: draft.subscriptions[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        username: input.username,
        role: input.role,
        profile: 'Newly added trainee profile created from the Microsoft Entra ID area.',
        assignedRoles: [input.role],
        groupMemberships: [],
      })

      pushNotification(
        draft,
        'success',
        'User created',
        `${input.name} is now available in Microsoft Entra ID.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'User',
        severity: 'success',
        details: `Directory user ${input.username} created.`,
      })
    })

    return createdId
  }

  const createGroup = (input: { name: string; description: string }) => {
    const createdId = createId('group')

    updateState((draft) => {
      draft.groups.unshift({
        id: createdId,
        name: input.name,
        type: 'Group',
        location: 'Global',
        subscription: draft.subscriptions[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        description: input.description,
        memberCount: 0,
      })

      pushNotification(
        draft,
        'success',
        'Group created',
        `${input.name} was added to Microsoft Entra ID.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Group',
        severity: 'success',
        details: `Directory group created with description: ${input.description}.`,
      })
    })

    return createdId
  }

  const createRoleAssignment = (input: {
    resourceId: string
    resourceName: string
    resourceType: string
    principalName: string
    principalType: PrincipalType
    role: RoleName
  }) => {
    updateState((draft) => {
      draft.roleAssignments.unshift({
        id: createId('role'),
        resourceId: input.resourceId,
        resourceName: input.resourceName,
        resourceType: input.resourceType,
        principalName: input.principalName,
        principalType: input.principalType,
        role: input.role,
        createdAt: new Date().toISOString(),
      })

      touchResource(draft, input.resourceId)

      pushNotification(
        draft,
        'success',
        'Role assignment added',
        `${input.principalName} now has ${input.role} access on ${input.resourceName}.`,
      )
      pushActivity(draft, {
        action: 'Update',
        resourceId: input.resourceId,
        resourceName: input.resourceName,
        resourceType: input.resourceType,
        severity: 'success',
        details: `${input.role} role assigned to ${input.principalName}.`,
      })
    })
  }

  const createKeyVault = (input: {
    name: string
    resourceGroup: string
    location: string
    pricingTier: 'Standard' | 'Premium'
    tags?: KeyValueTag[]
  }) => {
    const createdId = createId('kv')

    updateState((draft) => {
      draft.keyVaults.unshift({
        id: createdId,
        name: input.name,
        type: 'Key Vault',
        location: input.location,
        subscription: draft.subscriptions[0],
        resourceGroup: input.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: normalizeTags(input.tags),
        pricingTier: input.pricingTier,
        secrets: [],
        keys: ['simulator-key'],
        certificates: ['training-cert'],
        accessPolicies: ['Platform Engineers'],
      })

      pushNotification(
        draft,
        'success',
        'Key Vault created',
        `${input.name} is ready for secrets and certificates.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Key Vault',
        severity: 'success',
        details: `Key Vault created with ${input.pricingTier} pricing tier.`,
      })
    })

    return createdId
  }

  const addSecret = (vaultId: string, input: { name: string; value: string }) => {
    updateState((draft) => {
      const vault = draft.keyVaults.find((item) => item.id === vaultId)

      if (!vault) {
        return
      }

      vault.secrets.unshift({
        id: createId('secret'),
        name: input.name,
        value: input.value,
        createdAt: new Date().toISOString(),
      })
      vault.updatedAt = new Date().toISOString()

      pushNotification(
        draft,
        'success',
        'Secret added',
        `${input.name} was stored in ${vault.name}.`,
      )
      pushActivity(draft, {
        action: 'Update',
        resourceId: vaultId,
        resourceName: vault.name,
        resourceType: 'Key Vault',
        severity: 'success',
        details: `Secret ${input.name} added to the vault.`,
      })
    })
  }

  const createAlert = (input: {
    name: string
    resourceName: string
    condition: string
    actionGroup: string
    severity: 'Sev1' | 'Sev2' | 'Sev3'
  }) => {
    const createdId = createId('alert')

    updateState((draft) => {
      const linkedResource = findResourceByName(draft, input.resourceName)

      draft.alerts.unshift({
        id: createdId,
        name: input.name,
        type: 'Alert Rule',
        location: linkedResource?.location ?? 'Global',
        subscription: linkedResource?.subscription ?? draft.subscriptions[0],
        resourceGroup: linkedResource?.resourceGroup,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        severity: input.severity,
        resourceName: input.resourceName,
        condition: input.condition,
        actionGroup: input.actionGroup,
        status: 'Enabled',
      })

      pushNotification(
        draft,
        'success',
        'Alert rule created',
        `${input.name} now monitors ${input.resourceName}.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Alert Rule',
        severity: 'success',
        details: `Alert rule created with condition ${input.condition}.`,
      })
    })

    return createdId
  }

  const createBudget = (input: { name: string; amount: number; scope: string }) => {
    const createdId = createId('budget')

    updateState((draft) => {
      draft.budgets.unshift({
        id: createdId,
        name: input.name,
        type: 'Budget',
        location: 'Global',
        subscription: draft.subscriptions[0],
        resourceGroup: input.scope,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        tags: [],
        amount: input.amount,
        spent: 0,
        threshold: 80,
        scope: input.scope,
        status: 'Healthy',
      })

      pushNotification(
        draft,
        'success',
        'Budget created',
        `${input.name} will notify at 80% utilization.`,
      )
      pushActivity(draft, {
        action: 'Create',
        resourceId: createdId,
        resourceName: input.name,
        resourceType: 'Budget',
        severity: 'success',
        details: `Budget scoped to ${input.scope} with monthly amount ${input.amount}.`,
      })
    })

    return createdId
  }

  const setDiagnostics = (resourceId: string, next: Partial<DiagnosticSettings>) => {
    updateState((draft) => {
      draft.diagnostics[resourceId] = {
        storage: draft.diagnostics[resourceId]?.storage ?? false,
        logAnalytics: draft.diagnostics[resourceId]?.logAnalytics ?? false,
        ...next,
      }

      const resource = touchResource(draft, resourceId)

      if (resource) {
        pushActivity(draft, {
          action: 'Update',
          resourceId,
          resourceName: resource.name,
          resourceType: resource.type,
          severity: 'info',
          details: 'Diagnostic settings updated in the simulator.',
        })
      }
    })
  }

  const setTutorialEnabled = (enabled: boolean) => {
    updateState((draft) => {
      draft.tutorial.enabled = enabled
    })
  }

  const setActiveTutorialTask = (taskId: string) => {
    updateState((draft) => {
      draft.tutorial.activeTaskId = taskId
    })
  }

  const allResources = buildSearchIndex(state)
  const recentResources = allResources.slice(0, 8)
  const unreadNotifications = state.notifications.filter((item) => !item.read).length

  const searchResources = (query: string, filters: SearchFilters) => {
    const normalizedQuery = query.trim().toLowerCase()
    const shouldFilterByQuery = normalizedQuery.length > 0

    return allResources
      .filter((resource) => {
        const matchesQuery = !shouldFilterByQuery
          ? true
          : [resource.name, resource.type, resource.location, resource.resourceGroup ?? '']
              .join(' ')
              .toLowerCase()
              .includes(normalizedQuery)

        const matchesType = filters.type === 'All' || resource.type === filters.type
        const matchesLocation =
          filters.location === 'All' || resource.location === filters.location
        const matchesStatus = filters.status === 'All' || resource.status === filters.status

        return matchesQuery && matchesType && matchesLocation && matchesStatus
      })
      .slice(0, 12)
  }

  const value: AzurePortalContextValue = {
    state,
    serviceCatalog,
    allResources,
    recentResources,
    unreadNotifications,
    searchResources,
    emitNotification,
    toggleFavorite,
    markNotificationRead,
    removeNotification,
    dismissToast,
    createResourceGroup,
    createVirtualMachine,
    updateVirtualMachineStatus,
    restartVirtualMachine,
    deleteVirtualMachine,
    createStorageAccount,
    addStorageContainer,
    uploadBlob,
    createVirtualNetwork,
    createAppService,
    createPublicIp,
    createDnsZone,
    addDnsRecord,
    createSqlDatabase,
    createCosmosAccount,
    addCosmosExplorerNode,
    createOpenSourceDatabase,
    createUser,
    createGroup,
    createRoleAssignment,
    createKeyVault,
    addSecret,
    createAlert,
    createBudget,
    setDiagnostics,
    setTutorialEnabled,
    setActiveTutorialTask,
  }

  return (
    <AzurePortalContext.Provider value={value}>
      {children}
    </AzurePortalContext.Provider>
  )
}

// Provider et hook co-localisés à dessein (pattern React idiomatique) ;
// impacte seulement le confort du Fast Refresh en dev, pas la correction en production.
// eslint-disable-next-line react-refresh/only-export-components
export function useAzurePortal() {
  const context = useContext(AzurePortalContext)

  if (!context) {
    throw new Error('useAzurePortal must be used inside AzurePortalProvider')
  }

  return context
}