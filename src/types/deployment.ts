export type RiskSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
export type FindingCategory = 'Security' | 'Networking' | 'Cost' | 'Reliability' | 'Performance' | 'Governance';
export type DeploymentStepStatus = 'pending' | 'running' | 'succeeded' | 'failed' | 'warning';
export type DeploymentStatus = 'running' | 'succeeded' | 'failed' | 'cancelled';

export type ResourceConfiguration = {
  [key: string]: unknown;
}

// NOTE : `type`, pas `interface`, pour tous les types ci-dessous. Une interface
// n'étend pas structurellement `Record<string, unknown>` en position générique
// contrainte (`T extends Record<string, unknown>`), ce qui casse leur usage
// avec des composants génériques comme ResourceTable. Voir la même remarque
// dans src/types/database.ts pour le détail du comportement TypeScript.

export type DeploymentFinding = {
  id: string;
  ruleId: string;
  severity: RiskSeverity;
  category: FindingCategory;
  title: string;
  description: string;
  impact: string;
  recommendation: string;
  field?: string;
  currentValue?: unknown;
  cliExample?: string;
  bicepExample?: string;
}

export type DeploymentStep = {
  id: string;
  name: string;
  status: DeploymentStepStatus;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  message?: string;
}

export type ScoreBreakdown = {
  security: number;
  networking: number;
  cost: number;
  reliability: number;
  governance: number;
}

export type DeploymentReport = {
  sessionId: string;
  generatedAt: string;
  resourceName: string;
  resourceType: string;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  totalFindings: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  summary: string;
  whatUserDid: string[];
  whatWentWrong: string[];
  positiveActions: string[];
  findings: DeploymentFinding[];
  learningNotes: string[];
  estimatedMonthlyCost?: number;
}

export type DeploymentSession = {
  id: string;
  sessionName: string;
  startedAt: string;
  completedAt?: string;
  status: DeploymentStatus;
  userId?: string;
  resourceConfig: ResourceConfiguration;
  steps: DeploymentStep[];
  findings: DeploymentFinding[];
  score?: number;
  report?: DeploymentReport;
}
