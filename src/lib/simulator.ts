export type NotificationTone = 'success' | 'error' | 'warning' | 'info'

export type TutorialLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export type RoleName = 'Owner' | 'Contributor' | 'Reader'

export type PrincipalType = 'User' | 'Group'

export type VmStatus = 'Running' | 'Stopped' | 'Deallocated' | 'Deploying'

export interface KeyValueTag {
  key: string
  value: string
}

export interface BaseResource {
  id: string
  name: string
  type: string
  location: string
  subscription: string
  resourceGroup?: string
  createdAt: string
  updatedAt: string
  status?: string
  tags: KeyValueTag[]
}

export interface ResourceGroup extends BaseResource {
  type: 'Resource Group'
  status: 'Succeeded' | 'Deploying' | 'Deleting'
}

export interface VirtualMachine extends BaseResource {
  type: 'Virtual Machine'
  status: VmStatus
  vmSize: string
  operatingSystem: string
  publicIpName: string
  publicIp: string
  privateIp: string
  dnsName: string
  availability: string
  image: string
  diskType: string
  encryption: boolean
  virtualNetwork: string
  subnet: string
  securityGroup: string
  monitoring: boolean
  backup: boolean
  autoShutdown: boolean
  extensions: string[]
  cloudInit: string
}

export interface StorageContainer {
  id: string
  name: string
  accessLevel: 'Private' | 'Blob' | 'Container'
  fileCount: number
  lastUpload?: string
}

export interface StorageAccount extends BaseResource {
  type: 'Storage Account'
  performance: 'Standard' | 'Premium'
  redundancy: 'LRS' | 'GRS' | 'ZRS'
  containers: StorageContainer[]
  fileShares: string[]
  queues: string[]
  tables: string[]
}

export interface Subnet {
  id: string
  name: string
  addressRange: string
}

export interface VirtualNetwork extends BaseResource {
  type: 'Virtual Network'
  addressSpace: string
  subnets: Subnet[]
  peerings: string[]
  connectedDevices: string[]
}

export interface DeploymentEntry {
  id: string
  environment: string
  source: string
  status: 'Succeeded' | 'Running' | 'Failed'
  startedAt: string
}

export interface AppService extends BaseResource {
  type: 'App Service'
  status: 'Running' | 'Stopped'
  publish: 'Code' | 'Container'
  runtime: string
  appServicePlan: string
  url: string
  deploymentSource: 'GitHub' | 'Local Git' | 'FTP'
  deployments: DeploymentEntry[]
}

export interface PublicIpAddress extends BaseResource {
  type: 'Public IP Address'
  ipAddress: string
  assignment: 'Static' | 'Dynamic'
  sku: 'Basic' | 'Standard'
  linkedVmId?: string
}

export interface DnsRecordSet {
  id: string
  name: string
  recordType: 'A' | 'CNAME' | 'TXT'
  value: string
  ttl: number
}

export interface DnsZone extends BaseResource {
  type: 'DNS Zone'
  domain: string
  recordSets: DnsRecordSet[]
}

export interface SqlDatabase extends BaseResource {
  type: 'SQL Database'
  serverName: string
  adminLogin: string
  password: string
  computeStorage: string
  backupRedundancy: string
  connectionString: string
}

export interface CosmosExplorerDatabase {
  id: string
  name: string
  containers: string[]
}

export interface CosmosAccount extends BaseResource {
  type: 'Cosmos DB Account'
  api: 'Core SQL' | 'MongoDB' | 'Cassandra'
  capacityMode: 'Provisioned' | 'Serverless'
  endpoint: string
  connectionString: string
  explorer: CosmosExplorerDatabase[]
  sampleDocument: string
}

export interface OpenSourceDatabase extends BaseResource {
  type: 'PostgreSQL Flexible Server' | 'MySQL Flexible Server'
  engine: 'PostgreSQL Flexible Server' | 'MySQL Flexible Server'
  computeTier: string
  backupRetention: number
  highAvailability: boolean
  connectionString: string
}

export interface EntraUser extends BaseResource {
  type: 'User'
  username: string
  role: string
  profile: string
  assignedRoles: string[]
  groupMemberships: string[]
}

export interface EntraGroup extends BaseResource {
  type: 'Group'
  description: string
  memberCount: number
}

export interface AppRegistration extends BaseResource {
  type: 'App Registration'
  clientId: string
  redirectUri: string
}

export interface SecretItem {
  id: string
  name: string
  value: string
  createdAt: string
}

export interface KeyVault extends BaseResource {
  type: 'Key Vault'
  pricingTier: 'Standard' | 'Premium'
  secrets: SecretItem[]
  keys: string[]
  certificates: string[]
  accessPolicies: string[]
}

export interface AlertRule extends BaseResource {
  type: 'Alert Rule'
  severity: 'Sev1' | 'Sev2' | 'Sev3'
  resourceName: string
  condition: string
  actionGroup: string
  status: 'Enabled' | 'Disabled'
}

export interface Budget extends BaseResource {
  type: 'Budget'
  amount: number
  spent: number
  threshold: number
  scope: string
  status: 'Healthy' | 'Warning'
}

export interface Invoice extends BaseResource {
  type: 'Invoice'
  billingPeriod: string
  amount: number
  status: 'Paid' | 'Due'
}

export interface RoleAssignment {
  id: string
  resourceId: string
  resourceName: string
  resourceType: string
  principalName: string
  principalType: PrincipalType
  role: RoleName
  createdAt: string
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  severity: NotificationTone
  createdAt: string
  read: boolean
}

export interface ToastItem {
  id: string
  title: string
  message: string
  severity: NotificationTone
}

export interface ActivityEntry {
  id: string
  action: string
  resourceId?: string
  resourceName: string
  resourceType: string
  user: string
  createdAt: string
  severity: NotificationTone
  details: string
}

export interface TutorialTask {
  id: string
  title: string
  level: TutorialLevel
  points: number
  description: string
  steps: string[]
  completed: boolean
}

export interface DiagnosticSettings {
  storage: boolean
  logAnalytics: boolean
}

export interface TutorialState {
  enabled: boolean
  activeTaskId: string
  tasks: TutorialTask[]
  points: number
}

export interface SearchResult {
  id: string
  name: string
  type: string
  location: string
  route: string
  updatedAt: string
  resourceGroup?: string
  status?: string
}

export interface ServiceLink {
  id: string
  title: string
  description: string
  route: string
  accent: string
  category: string
}

export interface SearchFilters {
  type: string
  location: string
  status: string
}

export interface VmWizardBasics {
  subscription: string
  resourceGroup: string
  name: string
  region: string
  availability: string
  image: string
  size: string
  vmType: 'Azure virtual machine' | 'Azure virtual machine scale set'
}

export interface VmWizardDisks {
  osDiskType: string
  encryption: boolean
}

export interface VmWizardNetworking {
  virtualNetwork: string
  subnet: string
  publicIp: string
  nicSecurityGroup: string
}

export interface VmWizardManagement {
  autoShutdown: boolean
  monitoring: boolean
  backup: boolean
}

export interface VmWizardAdvanced {
  extensions: string
  cloudInit: string
}

export interface VmWizardState {
  basics: VmWizardBasics
  disks: VmWizardDisks
  networking: VmWizardNetworking
  management: VmWizardManagement
  advanced: VmWizardAdvanced
  tags: KeyValueTag[]
}

export interface SimulatorState {
  subscriptions: string[]
  regions: string[]
  resourceGroups: ResourceGroup[]
  virtualMachines: VirtualMachine[]
  storageAccounts: StorageAccount[]
  virtualNetworks: VirtualNetwork[]
  appServices: AppService[]
  publicIps: PublicIpAddress[]
  dnsZones: DnsZone[]
  sqlDatabases: SqlDatabase[]
  cosmosAccounts: CosmosAccount[]
  openSourceDatabases: OpenSourceDatabase[]
  users: EntraUser[]
  groups: EntraGroup[]
  appRegistrations: AppRegistration[]
  keyVaults: KeyVault[]
  roleAssignments: RoleAssignment[]
  alerts: AlertRule[]
  budgets: Budget[]
  invoices: Invoice[]
  notifications: NotificationItem[]
  toasts: ToastItem[]
  activityLog: ActivityEntry[]
  diagnostics: Record<string, DiagnosticSettings>
  favoriteIds: string[]
  tutorial: TutorialState
}

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

export const subscriptions = ['Azure Training Subscription', 'Corporate Sandbox']

export const regions = [
  'East US',
  'East US 2',
  'Central US',
  'North Central US',
  'South Central US',
  'West US',
  'West US 2',
  'West Europe',
  'North Europe',
  'Sweden Central',
  'UAE North',
  'South India',
  'Southeast Asia',
  'Japan East',
  'Australia East',
]

export const serviceCatalog: ServiceLink[] = [
  {
    id: 'virtual-machines',
    title: 'Virtual Machines',
    description: 'Provision and manage compute instances with realistic lifecycle controls.',
    route: '/virtual-machines',
    accent: 'from-sky-500 to-cyan-400',
    category: 'Compute',
  },
  {
    id: 'storage-accounts',
    title: 'Storage Accounts',
    description: 'Create containers, shares, queues, and tables from one storage view.',
    route: '/storage-accounts',
    accent: 'from-emerald-500 to-teal-400',
    category: 'Storage',
  },
  {
    id: 'sql-databases',
    title: 'SQL Databases',
    description: 'Simulate Azure SQL creation, query editing, and connection setup.',
    route: '/sql-databases',
    accent: 'from-orange-500 to-amber-400',
    category: 'Databases',
  },
  {
    id: 'virtual-networks',
    title: 'Virtual Networks',
    description: 'Understand address spaces, subnets, and peering relationships.',
    route: '/virtual-networks',
    accent: 'from-indigo-500 to-blue-500',
    category: 'Networking',
  },
  {
    id: 'app-services',
    title: 'App Services',
    description: 'Publish code or containers with deployment center settings.',
    route: '/app-services',
    accent: 'from-fuchsia-500 to-pink-400',
    category: 'Compute',
  },
  {
    id: 'resource-groups',
    title: 'Resource Groups',
    description: 'Organize your workloads across shared or isolated environments.',
    route: '/resource-groups',
    accent: 'from-slate-500 to-slate-300',
    category: 'Management',
  },
  {
    id: 'public-ips',
    title: 'Public IPs & DNS',
    description: 'Assign public endpoints and manage DNS zones plus record sets.',
    route: '/public-ips',
    accent: 'from-cyan-500 to-sky-300',
    category: 'Networking',
  },
  {
    id: 'cosmos-db',
    title: 'Cosmos DB',
    description: 'Work with APIs, capacity modes, and a simple data explorer.',
    route: '/cosmos-db',
    accent: 'from-violet-500 to-purple-400',
    category: 'Databases',
  },
  {
    id: 'open-source-databases',
    title: 'PostgreSQL / MySQL',
    description: 'Deploy flexible servers for open-source engines with HA settings.',
    route: '/open-source-databases',
    accent: 'from-lime-500 to-emerald-400',
    category: 'Databases',
  },
  {
    id: 'entra-id',
    title: 'Microsoft Entra ID',
    description: 'Manage users, groups, applications, and delegated access.',
    route: '/entra-id',
    accent: 'from-blue-600 to-sky-400',
    category: 'Identity',
  },
  {
    id: 'key-vaults',
    title: 'Key Vaults',
    description: 'Secure secrets, keys, and certificates with access policies.',
    route: '/key-vaults',
    accent: 'from-amber-500 to-yellow-300',
    category: 'Security',
  },
  {
    id: 'monitor',
    title: 'Monitor',
    description: 'Review metrics, alerts, and active health signals for resources.',
    route: '/monitor',
    accent: 'from-rose-500 to-orange-400',
    category: 'Operations',
  },
  {
    id: 'cost-management',
    title: 'Cost Management',
    description: 'Track monthly spend, budgets, invoices, and resource group costs.',
    route: '/cost-management',
    accent: 'from-teal-500 to-cyan-400',
    category: 'FinOps',
  },
  {
    id: 'activity-log',
    title: 'Activity Log',
    description: 'Audit operations, filter actions, and configure diagnostics.',
    route: '/activity-log',
    accent: 'from-zinc-500 to-slate-400',
    category: 'Operations',
  },
]

export const vmSizeOptions = [
  'Standard_B2s',
  'Standard_D4s_v5',
  'Standard_E4ds_v5',
  'Standard_DS2_v2',
]

export const vmImageOptions = [
  'Ubuntu 24.04 LTS',
  'Windows Server 2022',
  'Red Hat Enterprise Linux 9',
]

export const availabilityOptions = ['Zone', 'Set', 'None']

export const diskTypeOptions = ['Premium SSD', 'Standard SSD', 'Standard HDD']

export const performanceOptions = ['Standard', 'Premium']

export const redundancyOptions = ['LRS', 'GRS', 'ZRS']

export const publishOptions = ['Code', 'Container']

export const runtimeOptions = ['Node.js 22 LTS', 'Python 3.12', '.NET 8', 'Java 21']

export const publicIpSkuOptions = ['Basic', 'Standard']

export const publicIpAssignmentOptions = ['Static', 'Dynamic']

export const cosmosApiOptions = ['Core SQL', 'MongoDB', 'Cassandra']

export const cosmosCapacityOptions = ['Provisioned', 'Serverless']

export const openSourceEngineOptions = ['PostgreSQL Flexible Server', 'MySQL Flexible Server']

export const roleOptions: RoleName[] = ['Owner', 'Contributor', 'Reader']

export const deploymentSources: AppService['deploymentSource'][] = ['GitHub', 'Local Git', 'FTP']

export const vmCreationProgressStages = [
  'Creating resource group...',
  'Creating virtual machine...',
  'Configuring networking...',
  'Deployment complete!',
]

export const vmWizardDefaults: VmWizardState = {
  basics: {
    subscription: subscriptions[0],
    resourceGroup: 'dev-rg',
    name: '',
    region: regions[0],
    availability: 'Zone',
    image: vmImageOptions[0],
    size: vmSizeOptions[0],
    vmType: 'Azure virtual machine',
  },
  disks: {
    osDiskType: diskTypeOptions[0],
    encryption: true,
  },
  networking: {
    virtualNetwork: 'vnet-app-dev',
    subnet: 'frontend',
    publicIp: 'Create new',
    nicSecurityGroup: 'nsg-web-tier',
  },
  management: {
    autoShutdown: true,
    monitoring: true,
    backup: false,
  },
  advanced: {
    extensions: 'Azure Monitor Agent',
    cloudInit: '#cloud-config\npackage_update: true',
  },
  tags: [
    { key: 'env', value: 'lab' },
    { key: 'owner', value: 'azure-trainee' },
  ],
}

export const monitorSeries = [
  { time: '08:00', cpu: 34, memory: 48, network: 22 },
  { time: '10:00', cpu: 42, memory: 51, network: 27 },
  { time: '12:00', cpu: 57, memory: 60, network: 44 },
  { time: '14:00', cpu: 65, memory: 63, network: 39 },
  { time: '16:00', cpu: 54, memory: 58, network: 31 },
  { time: '18:00', cpu: 41, memory: 49, network: 19 },
]

export const monthlyCostSeries = [
  { month: 'Jan', compute: 420, storage: 180, database: 260, network: 110 },
  { month: 'Feb', compute: 468, storage: 190, database: 278, network: 120 },
  { month: 'Mar', compute: 495, storage: 205, database: 301, network: 127 },
  { month: 'Apr', compute: 522, storage: 214, database: 318, network: 141 },
  { month: 'May', compute: 551, storage: 226, database: 332, network: 149 },
  { month: 'Jun', compute: 540, storage: 233, database: 346, network: 155 },
]

export const tutorialTaskSeed: TutorialTask[] = [
  {
    id: 'tutorial-rg',
    title: 'Provision training resource group',
    level: 'Beginner',
    points: 120,
    description: 'Create a resource group named training-rg-eastus in East US.',
    steps: [
      'Open Resource Groups and launch Create resource group.',
      'Set the name to training-rg-eastus.',
      'Choose East US and save the new group.',
    ],
    completed: false,
  },
  {
    id: 'tutorial-vm',
    title: 'Deploy training virtual machine',
    level: 'Beginner',
    points: 180,
    description: 'Create a VM named training-vm1 in East US and review its details.',
    steps: [
      'Open Virtual Machines and select Create.',
      'Fill the Basics tab with training-vm1 in East US.',
      'Complete Review + create and wait for deployment.',
    ],
    completed: false,
  },
  {
    id: 'tutorial-storage',
    title: 'Create shared storage account',
    level: 'Intermediate',
    points: 140,
    description: 'Create a storage account named sttrainingassets with Standard + LRS.',
    steps: [
      'Open Storage Accounts and create a new account.',
      'Use name sttrainingassets in East US.',
      'Keep Standard performance and LRS redundancy.',
    ],
    completed: false,
  },
  {
    id: 'tutorial-rbac',
    title: 'Grant contributor access',
    level: 'Intermediate',
    points: 160,
    description: 'Assign the Contributor role to Omar Hasan on any resource.',
    steps: [
      'Open a resource details page and switch to Access control (IAM).',
      'Add a role assignment for Omar Hasan.',
      'Validate access using the Check access search.',
    ],
    completed: false,
  },
  {
    id: 'tutorial-alert',
    title: 'Add CPU alert rule',
    level: 'Advanced',
    points: 190,
    description: 'Create an alert rule using a CPU > 80% condition.',
    steps: [
      'Open Monitor and create a new alert rule.',
      'Pick a resource and set the condition to CPU > 80%.',
      'Attach any action group and save.',
    ],
    completed: false,
  },
  {
    id: 'tutorial-secret',
    title: 'Store lab secret',
    level: 'Advanced',
    points: 150,
    description: 'Add a secret named lab-password to kv-shared-sec.',
    steps: [
      'Open the kv-shared-sec key vault details page.',
      'Add a new secret named lab-password.',
      'Verify the secret appears masked in the secrets list.',
    ],
    completed: false,
  },
]

export function getResourceRoute(type: string, id: string): string {
  switch (type) {
    case 'Resource Group':
      return `/resource-groups/${id}`
    case 'Virtual Machine':
      return `/virtual-machines/${id}`
    case 'Storage Account':
      return `/storage-accounts/${id}`
    case 'Virtual Network':
      return `/virtual-networks/${id}`
    case 'App Service':
      return `/app-services/${id}`
    case 'Public IP Address':
      return `/public-ips/${id}`
    case 'DNS Zone':
      return `/dns-zones/${id}`
    case 'SQL Database':
      return `/sql-databases/${id}`
    case 'Cosmos DB Account':
      return `/cosmos-db/${id}`
    case 'PostgreSQL Flexible Server':
    case 'MySQL Flexible Server':
      return `/open-source-databases/${id}`
    case 'User':
      return `/entra-id/users/${id}`
    case 'Group':
    case 'App Registration':
      return '/entra-id'
    case 'Key Vault':
      return `/key-vaults/${id}`
    case 'Alert Rule':
      return '/monitor'
    case 'Budget':
    case 'Invoice':
      return '/cost-management'
    default:
      return '/all-resources'
  }
}

export function getInitialSimulatorState(): SimulatorState {
  const resourceGroups: ResourceGroup[] = [
    {
      id: 'rg-dev',
      name: 'dev-rg',
      type: 'Resource Group',
      location: 'East US',
      subscription: subscriptions[0],
      createdAt: daysAgo(18),
      updatedAt: hoursAgo(4),
      status: 'Succeeded',
      tags: [{ key: 'env', value: 'dev' }],
    },
    {
      id: 'rg-prod',
      name: 'prod-rg',
      type: 'Resource Group',
      location: 'West Europe',
      subscription: subscriptions[0],
      createdAt: daysAgo(60),
      updatedAt: hoursAgo(8),
      status: 'Succeeded',
      tags: [{ key: 'env', value: 'prod' }],
    },
    {
      id: 'rg-test',
      name: 'test-rg',
      type: 'Resource Group',
      location: 'North Europe',
      subscription: subscriptions[0],
      createdAt: daysAgo(30),
      updatedAt: hoursAgo(12),
      status: 'Succeeded',
      tags: [{ key: 'env', value: 'test' }],
    },
    {
      id: 'rg-staging',
      name: 'staging-rg',
      type: 'Resource Group',
      location: 'Central US',
      subscription: subscriptions[1],
      createdAt: daysAgo(12),
      updatedAt: hoursAgo(18),
      status: 'Succeeded',
      tags: [{ key: 'env', value: 'staging' }],
    },
    {
      id: 'rg-shared',
      name: 'shared-rg',
      type: 'Resource Group',
      location: 'UAE North',
      subscription: subscriptions[0],
      createdAt: daysAgo(90),
      updatedAt: hoursAgo(36),
      status: 'Succeeded',
      tags: [{ key: 'env', value: 'shared' }],
    },
  ]

  const publicIps: PublicIpAddress[] = [
    {
      id: 'pip-web-01',
      name: 'pip-web-01',
      type: 'Public IP Address',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(11),
      updatedAt: hoursAgo(2),
      tags: [],
      ipAddress: '20.45.12.8',
      assignment: 'Static',
      sku: 'Standard',
      linkedVmId: 'vm-web-01',
    },
    {
      id: 'pip-batch-01',
      name: 'pip-batch-01',
      type: 'Public IP Address',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(20),
      updatedAt: hoursAgo(22),
      tags: [],
      ipAddress: '52.168.10.19',
      assignment: 'Static',
      sku: 'Standard',
      linkedVmId: 'vm-batch-01',
    },
    {
      id: 'pip-appservice',
      name: 'pip-appservice',
      type: 'Public IP Address',
      location: 'North Europe',
      subscription: subscriptions[1],
      resourceGroup: 'staging-rg',
      createdAt: daysAgo(4),
      updatedAt: hoursAgo(6),
      tags: [],
      ipAddress: '13.94.102.44',
      assignment: 'Dynamic',
      sku: 'Basic',
    },
  ]

  const virtualNetworks: VirtualNetwork[] = [
    {
      id: 'vnet-hub-prod',
      name: 'vnet-hub-prod',
      type: 'Virtual Network',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(45),
      updatedAt: hoursAgo(10),
      tags: [{ key: 'tier', value: 'hub' }],
      addressSpace: '10.10.0.0/16',
      subnets: [
        { id: 'subnet-prod-app', name: 'app', addressRange: '10.10.1.0/24' },
        { id: 'subnet-prod-data', name: 'data', addressRange: '10.10.2.0/24' },
      ],
      peerings: ['vnet-app-dev'],
      connectedDevices: ['batch-worker-01', 'sales-sql'],
    },
    {
      id: 'vnet-app-dev',
      name: 'vnet-app-dev',
      type: 'Virtual Network',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(14),
      updatedAt: hoursAgo(3),
      tags: [{ key: 'tier', value: 'spoke' }],
      addressSpace: '10.20.0.0/16',
      subnets: [
        { id: 'subnet-dev-frontend', name: 'frontend', addressRange: '10.20.1.0/24' },
        { id: 'subnet-dev-backend', name: 'backend', addressRange: '10.20.2.0/24' },
      ],
      peerings: ['vnet-hub-prod'],
      connectedDevices: ['vm-web-01', 'portal-training-web'],
    },
  ]

  const virtualMachines: VirtualMachine[] = [
    {
      id: 'vm-web-01',
      name: 'vm-web-01',
      type: 'Virtual Machine',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(10),
      updatedAt: hoursAgo(2),
      status: 'Running',
      tags: [
        { key: 'env', value: 'dev' },
        { key: 'owner', value: 'web-team' },
      ],
      vmSize: 'Standard_B2s',
      operatingSystem: 'Linux',
      publicIpName: 'pip-web-01',
      publicIp: '20.45.12.8',
      privateIp: '10.20.1.4',
      dnsName: 'vm-web-01.eastus.cloudapp.azure.com',
      availability: 'Zone',
      image: 'Ubuntu 24.04 LTS',
      diskType: 'Premium SSD',
      encryption: true,
      virtualNetwork: 'vnet-app-dev',
      subnet: 'frontend',
      securityGroup: 'nsg-web-tier',
      monitoring: true,
      backup: false,
      autoShutdown: true,
      extensions: ['Azure Monitor Agent', 'Dependency Agent'],
      cloudInit: '#cloud-config\npackages:\n  - nginx',
    },
    {
      id: 'vm-payroll-01',
      name: 'payroll-api-01',
      type: 'Virtual Machine',
      location: 'North Europe',
      subscription: subscriptions[0],
      resourceGroup: 'test-rg',
      createdAt: daysAgo(28),
      updatedAt: hoursAgo(13),
      status: 'Stopped',
      tags: [
        { key: 'env', value: 'test' },
        { key: 'owner', value: 'finance-team' },
      ],
      vmSize: 'Standard_D4s_v5',
      operatingSystem: 'Windows',
      publicIpName: 'Not assigned',
      publicIp: 'None',
      privateIp: '10.30.1.8',
      dnsName: 'payroll-api-01.ne.cloudapp.azure.com',
      availability: 'Set',
      image: 'Windows Server 2022',
      diskType: 'Standard SSD',
      encryption: true,
      virtualNetwork: 'vnet-app-dev',
      subnet: 'backend',
      securityGroup: 'nsg-api-tier',
      monitoring: true,
      backup: true,
      autoShutdown: false,
      extensions: ['Azure Monitor Agent'],
      cloudInit: 'powershell: Install-WindowsFeature Web-Server',
    },
    {
      id: 'vm-batch-01',
      name: 'batch-worker-01',
      type: 'Virtual Machine',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(40),
      updatedAt: hoursAgo(20),
      status: 'Deallocated',
      tags: [
        { key: 'env', value: 'prod' },
        { key: 'owner', value: 'ops-team' },
      ],
      vmSize: 'Standard_E4ds_v5',
      operatingSystem: 'Linux',
      publicIpName: 'pip-batch-01',
      publicIp: '52.168.10.19',
      privateIp: '10.10.1.12',
      dnsName: 'batch-worker-01.we.cloudapp.azure.com',
      availability: 'None',
      image: 'Red Hat Enterprise Linux 9',
      diskType: 'Premium SSD',
      encryption: true,
      virtualNetwork: 'vnet-hub-prod',
      subnet: 'app',
      securityGroup: 'nsg-batch',
      monitoring: true,
      backup: true,
      autoShutdown: false,
      extensions: ['Azure Monitor Agent', 'Custom Script'],
      cloudInit: '#!/bin/bash\nyum update -y',
    },
  ]

  const storageAccounts: StorageAccount[] = [
    {
      id: 'st-devops-01',
      name: 'stdevops01',
      type: 'Storage Account',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(21),
      updatedAt: hoursAgo(6),
      tags: [{ key: 'env', value: 'dev' }],
      performance: 'Standard',
      redundancy: 'LRS',
      containers: [
        {
          id: 'container-build-artifacts',
          name: 'build-artifacts',
          accessLevel: 'Private',
          fileCount: 26,
          lastUpload: hoursAgo(5),
        },
        {
          id: 'container-images',
          name: 'images',
          accessLevel: 'Blob',
          fileCount: 114,
          lastUpload: hoursAgo(18),
        },
      ],
      fileShares: ['profiles', 'shared-docs'],
      queues: ['events'],
      tables: ['audit'],
    },
    {
      id: 'st-prodarchive',
      name: 'stprodarchive',
      type: 'Storage Account',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(55),
      updatedAt: hoursAgo(17),
      tags: [{ key: 'env', value: 'prod' }],
      performance: 'Premium',
      redundancy: 'GRS',
      containers: [
        {
          id: 'container-backups',
          name: 'backups',
          accessLevel: 'Private',
          fileCount: 12,
          lastUpload: hoursAgo(24),
        },
      ],
      fileShares: ['reports'],
      queues: ['billing-jobs'],
      tables: ['retention'],
    },
    {
      id: 'st-sharedlab',
      name: 'stsharedlab',
      type: 'Storage Account',
      location: 'UAE North',
      subscription: subscriptions[0],
      resourceGroup: 'shared-rg',
      createdAt: daysAgo(7),
      updatedAt: hoursAgo(11),
      tags: [{ key: 'env', value: 'shared' }],
      performance: 'Standard',
      redundancy: 'ZRS',
      containers: [
        {
          id: 'container-labs',
          name: 'labs',
          accessLevel: 'Container',
          fileCount: 8,
          lastUpload: hoursAgo(7),
        },
      ],
      fileShares: ['student-files'],
      queues: ['notifications'],
      tables: ['enrollment'],
    },
  ]

  const appServices: AppService[] = [
    {
      id: 'app-portal-training-web',
      name: 'portal-training-web',
      type: 'App Service',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(9),
      updatedAt: hoursAgo(1),
      tags: [{ key: 'stack', value: 'node' }],
      status: 'Running',
      publish: 'Code',
      runtime: 'Node.js 22 LTS',
      appServicePlan: 'asp-training-eastus',
      url: 'https://portal-training-web.azurewebsites.net',
      deploymentSource: 'GitHub',
      deployments: [
        {
          id: 'deploy-1',
          environment: 'production',
          source: 'main',
          status: 'Succeeded',
          startedAt: hoursAgo(2),
        },
        {
          id: 'deploy-2',
          environment: 'staging',
          source: 'feature/labs',
          status: 'Running',
          startedAt: hoursAgo(1),
        },
      ],
    },
    {
      id: 'app-api-labs-site',
      name: 'api-labs-site',
      type: 'App Service',
      location: 'North Europe',
      subscription: subscriptions[1],
      resourceGroup: 'staging-rg',
      createdAt: daysAgo(16),
      updatedAt: hoursAgo(14),
      tags: [{ key: 'stack', value: 'python' }],
      status: 'Running',
      publish: 'Container',
      runtime: 'Python 3.12',
      appServicePlan: 'asp-staging-ne',
      url: 'https://api-labs-site.azurewebsites.net',
      deploymentSource: 'Local Git',
      deployments: [
        {
          id: 'deploy-3',
          environment: 'production',
          source: 'registry.azurecr.io/api-labs:2026.04.18',
          status: 'Succeeded',
          startedAt: hoursAgo(14),
        },
      ],
    },
  ]

  const dnsZones: DnsZone[] = [
    {
      id: 'dns-contoso-training',
      name: 'contoso-training.lab',
      type: 'DNS Zone',
      location: 'Global',
      subscription: subscriptions[0],
      resourceGroup: 'shared-rg',
      createdAt: daysAgo(25),
      updatedAt: hoursAgo(3),
      tags: [],
      domain: 'contoso-training.lab',
      recordSets: [
        {
          id: 'record-www',
          name: 'www',
          recordType: 'A',
          value: '20.45.12.8',
          ttl: 300,
        },
        {
          id: 'record-api',
          name: 'api',
          recordType: 'CNAME',
          value: 'portal-training-web.azurewebsites.net',
          ttl: 300,
        },
      ],
    },
    {
      id: 'dns-fabrikam',
      name: 'fabrikam-azure.lab',
      type: 'DNS Zone',
      location: 'Global',
      subscription: subscriptions[1],
      resourceGroup: 'staging-rg',
      createdAt: daysAgo(13),
      updatedAt: hoursAgo(18),
      tags: [],
      domain: 'fabrikam-azure.lab',
      recordSets: [
        {
          id: 'record-root',
          name: '@',
          recordType: 'A',
          value: '13.94.102.44',
          ttl: 600,
        },
      ],
    },
  ]

  const sqlDatabases: SqlDatabase[] = [
    {
      id: 'sql-sales',
      name: 'sales-sql',
      type: 'SQL Database',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(31),
      updatedAt: hoursAgo(9),
      tags: [{ key: 'criticality', value: 'high' }],
      serverName: 'sql-prod-we-01',
      adminLogin: 'sqladmin',
      password: 'Pass@word1',
      computeStorage: 'General Purpose, 200 DTUs',
      backupRedundancy: 'Geo-redundant',
      connectionString:
        'Server=tcp:sql-prod-we-01.database.windows.net,1433;Initial Catalog=sales-sql;Persist Security Info=False;',
    },
    {
      id: 'sql-ops-reporting',
      name: 'ops-reporting',
      type: 'SQL Database',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(8),
      updatedAt: hoursAgo(5),
      tags: [{ key: 'criticality', value: 'medium' }],
      serverName: 'sql-dev-eastus-02',
      adminLogin: 'reportsadmin',
      password: 'Pass@word1',
      computeStorage: 'Business Critical, 100 DTUs',
      backupRedundancy: 'Locally redundant',
      connectionString:
        'Server=tcp:sql-dev-eastus-02.database.windows.net,1433;Initial Catalog=ops-reporting;Persist Security Info=False;',
    },
  ]

  const cosmosAccounts: CosmosAccount[] = [
    {
      id: 'cosmos-training',
      name: 'cosmos-training',
      type: 'Cosmos DB Account',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(11),
      updatedAt: hoursAgo(8),
      tags: [{ key: 'workload', value: 'labs' }],
      api: 'Core SQL',
      capacityMode: 'Provisioned',
      endpoint: 'https://cosmos-training.documents.azure.com:443/',
      connectionString:
        'AccountEndpoint=https://cosmos-training.documents.azure.com:443/;AccountKey=simulated-key;',
      explorer: [
        { id: 'cosmos-db-labs', name: 'labs', containers: ['checkpoints', 'sessions'] },
      ],
      sampleDocument: JSON.stringify(
        {
          id: 'session-1208',
          trainee: 'Amina Saad',
          progress: 82,
          topic: 'Virtual Machines',
        },
        null,
        2,
      ),
    },
    {
      id: 'cosmos-telemetry',
      name: 'cosmos-telemetry',
      type: 'Cosmos DB Account',
      location: 'North Europe',
      subscription: subscriptions[1],
      resourceGroup: 'staging-rg',
      createdAt: daysAgo(15),
      updatedAt: hoursAgo(20),
      tags: [{ key: 'workload', value: 'observability' }],
      api: 'MongoDB',
      capacityMode: 'Serverless',
      endpoint: 'https://cosmos-telemetry.mongo.cosmos.azure.com:443/',
      connectionString:
        'mongodb://cosmos-telemetry.mongo.cosmos.azure.com:10255/?ssl=true&replicaSet=globaldb',
      explorer: [{ id: 'cosmos-db-events', name: 'events', containers: ['signals'] }],
      sampleDocument: JSON.stringify(
        {
          _id: 'evt-9001',
          service: 'portal-training-web',
          severity: 'info',
          region: 'North Europe',
        },
        null,
        2,
      ),
    },
  ]

  const openSourceDatabases: OpenSourceDatabase[] = [
    {
      id: 'pg-flex-ops',
      name: 'pg-flex-ops',
      type: 'PostgreSQL Flexible Server',
      engine: 'PostgreSQL Flexible Server',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(17),
      updatedAt: hoursAgo(15),
      tags: [{ key: 'engine', value: 'postgresql' }],
      computeTier: 'Burstable B2ms',
      backupRetention: 14,
      highAvailability: true,
      connectionString: 'postgresql://pgadmin@pg-flex-ops.postgres.database.azure.com:5432/postgres',
    },
    {
      id: 'mysql-flex-store',
      name: 'mysql-flex-store',
      type: 'MySQL Flexible Server',
      engine: 'MySQL Flexible Server',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(22),
      updatedAt: hoursAgo(12),
      tags: [{ key: 'engine', value: 'mysql' }],
      computeTier: 'General Purpose D2ds_v4',
      backupRetention: 7,
      highAvailability: false,
      connectionString: 'mysql://mysqladmin@mysql-flex-store.mysql.database.azure.com:3306/store',
    },
  ]

  const users: EntraUser[] = [
    {
      id: 'user-amina-saad',
      name: 'Amina Saad',
      type: 'User',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(120),
      updatedAt: hoursAgo(8),
      tags: [],
      username: 'amina.saad@contoso-training.lab',
      role: 'Cloud Administrator',
      profile: 'Owns the platform training subscriptions and lab blueprint approvals.',
      assignedRoles: ['Owner', 'User Access Administrator'],
      groupMemberships: ['Platform Engineers', 'Security Ops'],
    },
    {
      id: 'user-omar-hasan',
      name: 'Omar Hasan',
      type: 'User',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(75),
      updatedAt: hoursAgo(16),
      tags: [],
      username: 'omar.hasan@contoso-training.lab',
      role: 'Application Developer',
      profile: 'Builds sample workloads and reviews deployment outcomes during labs.',
      assignedRoles: ['Reader'],
      groupMemberships: ['Platform Engineers'],
    },
    {
      id: 'user-sara-youssef',
      name: 'Sara Youssef',
      type: 'User',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(64),
      updatedAt: hoursAgo(30),
      tags: [],
      username: 'sara.youssef@contoso-training.lab',
      role: 'Security Analyst',
      profile: 'Monitors key vaults, alerts, and privileged access workflows.',
      assignedRoles: ['Security Reader'],
      groupMemberships: ['Security Ops'],
    },
    {
      id: 'user-karim-ali',
      name: 'Karim Ali',
      type: 'User',
      location: 'Global',
      subscription: subscriptions[1],
      createdAt: daysAgo(55),
      updatedAt: hoursAgo(22),
      tags: [],
      username: 'karim.ali@contoso-training.lab',
      role: 'FinOps Specialist',
      profile: 'Tracks budgets, invoices, and optimization opportunities across environments.',
      assignedRoles: ['Cost Management Contributor'],
      groupMemberships: ['Lab Readers'],
    },
  ]

  const groups: EntraGroup[] = [
    {
      id: 'group-platform-engineers',
      name: 'Platform Engineers',
      type: 'Group',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(120),
      updatedAt: hoursAgo(8),
      tags: [],
      description: 'Maintains compute, storage, and shared training baselines.',
      memberCount: 7,
    },
    {
      id: 'group-lab-readers',
      name: 'Lab Readers',
      type: 'Group',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(90),
      updatedAt: hoursAgo(20),
      tags: [],
      description: 'Read-only access for trainees and observers.',
      memberCount: 24,
    },
    {
      id: 'group-security-ops',
      name: 'Security Ops',
      type: 'Group',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(60),
      updatedAt: hoursAgo(6),
      tags: [],
      description: 'Reviews secrets, alerts, and identity posture.',
      memberCount: 4,
    },
  ]

  const appRegistrations: AppRegistration[] = [
    {
      id: 'appreg-simulator-spa',
      name: 'simulator-spa',
      type: 'App Registration',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(18),
      updatedAt: hoursAgo(9),
      tags: [],
      clientId: '8c687d90-bf12-4f7b-8aaf-simulator-spa',
      redirectUri: 'https://localhost:5173/auth/callback',
    },
    {
      id: 'appreg-portal-api',
      name: 'portal-api',
      type: 'App Registration',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(26),
      updatedAt: hoursAgo(18),
      tags: [],
      clientId: '5c9fd490-2dcb-4f66-b28c-portal-api-app',
      redirectUri: 'api://portal-api/.default',
    },
  ]

  const keyVaults: KeyVault[] = [
    {
      id: 'kv-shared-sec',
      name: 'kv-shared-sec',
      type: 'Key Vault',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'shared-rg',
      createdAt: daysAgo(32),
      updatedAt: hoursAgo(7),
      tags: [{ key: 'tier', value: 'shared' }],
      pricingTier: 'Standard',
      secrets: [
        { id: 'secret-storage', name: 'storage-connection', value: 'UseDevelopmentStorage=true;', createdAt: daysAgo(3) },
      ],
      keys: ['lab-signing-key', 'ssh-host-key'],
      certificates: ['wildcard-contoso-training'],
      accessPolicies: ['Platform Engineers', 'Security Ops'],
    },
    {
      id: 'kv-prod-payments',
      name: 'kv-prod-payments',
      type: 'Key Vault',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(70),
      updatedAt: hoursAgo(26),
      tags: [{ key: 'tier', value: 'prod' }],
      pricingTier: 'Premium',
      secrets: [{ id: 'secret-db', name: 'sql-admin-password', value: 'P@ssword!', createdAt: daysAgo(12) }],
      keys: ['payments-rsa-01'],
      certificates: ['payments-api-cert'],
      accessPolicies: ['Security Ops'],
    },
  ]

  const roleAssignments: RoleAssignment[] = [
    {
      id: 'ra-vm-web-amina',
      resourceId: 'vm-web-01',
      resourceName: 'vm-web-01',
      resourceType: 'Virtual Machine',
      principalName: 'Amina Saad',
      principalType: 'User',
      role: 'Owner',
      createdAt: daysAgo(10),
    },
    {
      id: 'ra-kv-shared-sara',
      resourceId: 'kv-shared-sec',
      resourceName: 'kv-shared-sec',
      resourceType: 'Key Vault',
      principalName: 'Sara Youssef',
      principalType: 'User',
      role: 'Reader',
      createdAt: daysAgo(7),
    },
    {
      id: 'ra-rg-prod-group',
      resourceId: 'rg-prod',
      resourceName: 'prod-rg',
      resourceType: 'Resource Group',
      principalName: 'Platform Engineers',
      principalType: 'Group',
      role: 'Contributor',
      createdAt: daysAgo(15),
    },
  ]

  const alerts: AlertRule[] = [
    {
      id: 'alert-cpu-web',
      name: 'CPU high on vm-web-01',
      type: 'Alert Rule',
      location: 'East US',
      subscription: subscriptions[0],
      resourceGroup: 'dev-rg',
      createdAt: daysAgo(4),
      updatedAt: hoursAgo(1),
      tags: [],
      severity: 'Sev2',
      resourceName: 'vm-web-01',
      condition: 'CPU > 80%',
      actionGroup: 'On-call Engineers',
      status: 'Enabled',
    },
    {
      id: 'alert-storage-latency',
      name: 'Storage latency spike',
      type: 'Alert Rule',
      location: 'West Europe',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(12),
      updatedAt: hoursAgo(9),
      tags: [],
      severity: 'Sev3',
      resourceName: 'stprodarchive',
      condition: 'Availability < 99.9%',
      actionGroup: 'Storage Ops',
      status: 'Enabled',
    },
  ]

  const budgets: Budget[] = [
    {
      id: 'budget-engineering-labs',
      name: 'Engineering Labs Budget',
      type: 'Budget',
      location: 'Global',
      subscription: subscriptions[0],
      resourceGroup: 'shared-rg',
      createdAt: daysAgo(40),
      updatedAt: hoursAgo(5),
      tags: [],
      amount: 1500,
      spent: 1185,
      threshold: 80,
      scope: 'shared-rg',
      status: 'Warning',
    },
    {
      id: 'budget-prod-ops',
      name: 'Production Operations Budget',
      type: 'Budget',
      location: 'Global',
      subscription: subscriptions[0],
      resourceGroup: 'prod-rg',
      createdAt: daysAgo(55),
      updatedAt: hoursAgo(15),
      tags: [],
      amount: 4200,
      spent: 2480,
      threshold: 80,
      scope: 'prod-rg',
      status: 'Healthy',
    },
  ]

  const invoices: Invoice[] = [
    {
      id: 'invoice-mar-2026',
      name: 'Invoice March 2026',
      type: 'Invoice',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(19),
      updatedAt: daysAgo(18),
      tags: [],
      billingPeriod: 'Mar 2026',
      amount: 1782.35,
      status: 'Paid',
    },
    {
      id: 'invoice-feb-2026',
      name: 'Invoice February 2026',
      type: 'Invoice',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: daysAgo(48),
      updatedAt: daysAgo(47),
      tags: [],
      billingPeriod: 'Feb 2026',
      amount: 1698.72,
      status: 'Paid',
    },
    {
      id: 'invoice-apr-2026',
      name: 'Invoice April 2026',
      type: 'Invoice',
      location: 'Global',
      subscription: subscriptions[0],
      createdAt: hoursAgo(14),
      updatedAt: hoursAgo(14),
      tags: [],
      billingPeriod: 'Apr 2026',
      amount: 1895.12,
      status: 'Due',
    },
  ]

  const notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Deployment succeeded',
      message: 'portal-training-web finished deploying to East US.',
      severity: 'success',
      createdAt: hoursAgo(1),
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Budget threshold reached',
      message: 'Engineering Labs Budget crossed the 80% threshold.',
      severity: 'warning',
      createdAt: hoursAgo(4),
      read: false,
    },
    {
      id: 'notif-3',
      title: 'Key Vault review',
      message: 'Security Ops reviewed kv-shared-sec access policies.',
      severity: 'info',
      createdAt: hoursAgo(9),
      read: true,
    },
  ]

  const activityLog: ActivityEntry[] = [
    {
      id: 'activity-1',
      action: 'Create',
      resourceId: 'app-portal-training-web',
      resourceName: 'portal-training-web',
      resourceType: 'App Service',
      user: 'Amina Saad',
      createdAt: hoursAgo(1),
      severity: 'success',
      details: 'Deployment slot swapped successfully into production.',
    },
    {
      id: 'activity-2',
      action: 'Update',
      resourceId: 'kv-shared-sec',
      resourceName: 'kv-shared-sec',
      resourceType: 'Key Vault',
      user: 'Sara Youssef',
      createdAt: hoursAgo(7),
      severity: 'info',
      details: 'Access policy updated for Platform Engineers.',
    },
    {
      id: 'activity-3',
      action: 'Restart',
      resourceId: 'vm-web-01',
      resourceName: 'vm-web-01',
      resourceType: 'Virtual Machine',
      user: 'Omar Hasan',
      createdAt: hoursAgo(12),
      severity: 'warning',
      details: 'Virtual machine restarted after package refresh.',
    },
    {
      id: 'activity-4',
      action: 'Create',
      resourceId: 'alert-cpu-web',
      resourceName: 'CPU high on vm-web-01',
      resourceType: 'Alert Rule',
      user: 'Amina Saad',
      createdAt: daysAgo(4),
      severity: 'success',
      details: 'Alert rule created with CPU > 80% condition.',
    },
    {
      id: 'activity-5',
      action: 'Create',
      resourceId: 'dns-contoso-training',
      resourceName: 'contoso-training.lab',
      resourceType: 'DNS Zone',
      user: 'Karim Ali',
      createdAt: daysAgo(13),
      severity: 'info',
      details: 'DNS zone linked to shared ingress endpoints.',
    },
    {
      id: 'activity-6',
      action: 'Create',
      resourceId: 'rg-dev',
      resourceName: 'dev-rg',
      resourceType: 'Resource Group',
      user: 'Amina Saad',
      createdAt: daysAgo(18),
      severity: 'success',
      details: 'Foundational development resource group created for the lab platform.',
    },
  ]

  return {
    subscriptions: [...subscriptions],
    regions: [...regions],
    resourceGroups,
    virtualMachines,
    storageAccounts,
    virtualNetworks,
    appServices,
    publicIps,
    dnsZones,
    sqlDatabases,
    cosmosAccounts,
    openSourceDatabases,
    users,
    groups,
    appRegistrations,
    keyVaults,
    roleAssignments,
    alerts,
    budgets,
    invoices,
    notifications,
    toasts: [],
    activityLog,
    diagnostics: {
      'vm-web-01': { storage: true, logAnalytics: true },
      'kv-shared-sec': { storage: false, logAnalytics: true },
      'app-portal-training-web': { storage: true, logAnalytics: true },
    },
    favoriteIds: ['service:virtual-machines', 'service:monitor', 'vm-web-01', 'st-devops-01'],
    tutorial: {
      enabled: true,
      activeTaskId: tutorialTaskSeed[0].id,
      tasks: tutorialTaskSeed.map((task) => ({ ...task })),
      points: 0,
    },
  }
}