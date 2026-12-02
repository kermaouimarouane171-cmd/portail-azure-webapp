import type { DeploymentFinding, FindingCategory, ResourceConfiguration, RiskSeverity } from '../types/deployment';

/** Narrowing helpers : `ResourceConfiguration` est un sac de champs `unknown`
 * (la forme dépend du type de ressource), ces fonctions évitent `any` tout
 * en restant tolérantes à un champ absent ou mal typé. */
function asString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}
function asArray(value: unknown): unknown[] | undefined {
  return Array.isArray(value) ? value : undefined;
}

export const validateDeployment = (
  resourceType: string,
  config: ResourceConfiguration
): DeploymentFinding[] => {
  const findings: DeploymentFinding[] = [];

  const addFinding = (
    ruleId: string,
    severity: RiskSeverity,
    category: FindingCategory,
    title: string,
    description: string,
    impact: string,
    recommendation: string,
    field?: string,
    currentValue?: unknown
  ) => {
    findings.push({
      id: Math.random().toString(36).substr(2, 9),
      ruleId,
      severity,
      category,
      title,
      description,
      impact,
      recommendation,
      field,
      currentValue,
    });
  };

  if (!config.tags || Object.keys(config.tags).length === 0) {
    addFinding(
      'GOV-001',
      'Low',
      'Governance',
      'Missing Resource Tags',
      'The resource does not have any tags assigned.',
      'Difficult to track costs, ownership, and environment.',
      'Assign at least "Environment" and "Owner" tags.',
      'tags',
      config.tags
    );
  }

  switch (resourceType) {
    case 'VirtualMachine': {
      const publicIp = asString(config.publicIp);
      if (publicIp && publicIp !== 'None') {
        addFinding(
          'VM-SEC-001',
          'High',
          'Security',
          'Public IP attached without justification',
          'A public IP address is associated with this Virtual Machine.',
          'Exposes the VM directly to the public internet.',
          'Use Azure Bastion or a VPN for remote access instead of a Public IP.',
          'publicIp',
          config.publicIp
        );
      }
      if (!config.nicSecurityGroup) {
        addFinding(
          'VM-SEC-002',
          'Critical',
          'Security',
          'No Network Security Group (NSG) configured',
          'The network interface is missing an NSG.',
          'All inbound and outbound traffic is allowed, which is highly insecure.',
          'Attach an NSG and restrict traffic using least-privilege principles.',
          'nicSecurityGroup',
          config.nicSecurityGroup
        );
      }
      if (!config.monitoring) {
        addFinding(
          'VM-REL-001',
          'Medium',
          'Reliability',
          'Monitoring disabled',
          'VM monitoring and diagnostics are not enabled.',
          'No visibility into VM health, metrics, or logs in case of an issue.',
          'Enable Azure Monitor and diagnostic settings.',
          'monitoring',
          config.monitoring
        );
      }
      if (!config.backup) {
        addFinding(
          'VM-REL-002',
          'Medium',
          'Reliability',
          'Backup disabled',
          'Azure Backup is not configured for this VM.',
          'Data loss cannot be recovered in case of accidental deletion or corruption.',
          'Enable Azure Backup with a daily backup policy.',
          'backup',
          config.backup
        );
      }
      const size = asString(config.size);
      if (size && (size.includes('E4') || size.includes('D8'))) {
        addFinding(
          'VM-COST-001',
          'Low',
          'Cost',
          'Potentially overpriced VM size for workload',
          `The selected size (${size}) is relatively expensive.`,
          'Higher monthly costs.',
          'Ensure the workload requires this VM size; otherwise, downsize to a B-series or smaller D-series instance.',
          'size',
          size
        );
      }
      break;
    }

    case 'StorageAccount':
      if (config.redundancy === 'LRS') {
        addFinding(
          'SA-REL-001',
          'Medium',
          'Reliability',
          'Locally Redundant Storage (LRS) used',
          'LRS provides the lowest cost but no geo-redundancy.',
          'If the datacenter fails, data might be temporarily unavailable or lost.',
          'Use ZRS, GRS, or RA-GRS for production workloads.',
          'redundancy',
          config.redundancy
        );
      }
      break;

    case 'VirtualNetwork': {
      const subnets = asArray(config.subnets);
      if (!subnets || subnets.length === 0) {
        addFinding(
          'VNET-NET-001',
          'High',
          'Networking',
          'No subnets defined',
          'The Virtual Network has no subnets.',
          'Resources cannot be deployed into this Virtual Network.',
          'Add at least one subnet to the Virtual Network.',
          'subnets',
          config.subnets
        );
      }
      break;
    }

    case 'SqlDatabase':
      if (config.backupRedundancy === 'LRS') {
        addFinding(
          'SQL-REL-001',
          'Medium',
          'Reliability',
          'LRS backup redundancy used',
          'Database backups are only stored locally.',
          'Geo-restore is not available in case of a regional outage.',
          'Use GRS for backup storage redundancy.',
          'backupRedundancy',
          config.backupRedundancy
        );
      }
      break;

    case 'AppService':
      if (config.deploymentSource === 'FTP') {
        addFinding(
          'APP-SEC-001',
          'High',
          'Security',
          'FTP deployment source allowed',
          'FTP is an insecure protocol.',
          'Credentials and data are transmitted in plaintext.',
          'Disable FTP and use FTPS or a CI/CD pipeline (e.g., GitHub Actions, Azure DevOps).',
          'deploymentSource',
          config.deploymentSource
        );
      }
      break;

    default:
      break;
  }

  return findings;
};
