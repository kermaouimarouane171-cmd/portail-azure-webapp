import type {
  DeploymentReport,
  DeploymentSession,
  DeploymentStep,
  ResourceConfiguration,
} from '../types/deployment';
import { validateDeployment } from './validationRules';

export const startDeploymentSession = (
  sessionName: string,
  resourceConfig: ResourceConfiguration
): DeploymentSession => {
  return {
    id: Math.random().toString(36).substr(2, 9),
    sessionName,
    startedAt: new Date().toISOString(),
    status: 'running',
    resourceConfig,
    steps: [],
    findings: [],
  };
};

export const addDeploymentStep = (
  session: DeploymentSession,
  stepName: string,
  status: 'pending' | 'running' | 'succeeded' | 'failed' | 'warning',
  message?: string
): DeploymentSession => {
  const newStep: DeploymentStep = {
    id: Math.random().toString(36).substr(2, 9),
    name: stepName,
    status,
    startedAt: new Date().toISOString(),
    message,
  };

  if (status === 'succeeded' || status === 'failed' || status === 'warning') {
    newStep.completedAt = new Date().toISOString();
  }

  return {
    ...session,
    steps: [...session.steps, newStep],
  };
};

export const updateDeploymentStepStatus = (
  session: DeploymentSession,
  stepId: string,
  status: 'succeeded' | 'failed' | 'warning',
  message?: string
): DeploymentSession => {
  return {
    ...session,
    steps: session.steps.map((step) => {
      if (step.id === stepId) {
        return {
          ...step,
          status,
          completedAt: new Date().toISOString(),
          message: message || step.message,
        };
      }
      return step;
    }),
  };
};

export const generateDeploymentReport = (
  session: DeploymentSession,
  resourceType: string
): DeploymentSession => {
  const findings = validateDeployment(resourceType, session.resourceConfig);
  
  let score = 100;
  let criticalCount = 0;
  let highCount = 0;
  let mediumCount = 0;
  let lowCount = 0;

  findings.forEach((finding) => {
    switch (finding.severity) {
      case 'Critical':
        score -= 20;
        criticalCount++;
        break;
      case 'High':
        score -= 10;
        highCount++;
        break;
      case 'Medium':
        score -= 5;
        mediumCount++;
        break;
      case 'Low':
        score -= 2;
        lowCount++;
        break;
    }
  });

  score = Math.max(0, score);

  const configuredName = session.resourceConfig.name;

  const report: DeploymentReport = {
    sessionId: session.id,
    generatedAt: new Date().toISOString(),
    resourceName: typeof configuredName === 'string' && configuredName ? configuredName : 'Unknown Resource',
    resourceType,
    score,
    scoreBreakdown: {
      security: 100 - (criticalCount * 20 + highCount * 10),
      networking: 100,
      cost: 100 - lowCount * 2,
      reliability: 100 - mediumCount * 5,
      governance: 100,
    },
    totalFindings: findings.length,
    criticalCount,
    highCount,
    mediumCount,
    lowCount,
    summary: `Deployment completed with ${findings.length} findings. Overall score: ${score}/100.`,
    whatUserDid: ['Initiated resource creation via Portal Simulator'],
    whatWentWrong: findings.map((f) => f.title),
    positiveActions: [],
    findings,
    learningNotes: findings.map((f) => f.recommendation),
  };

  return {
    ...session,
    status: findings.some(f => f.severity === 'Critical') ? 'failed' : 'succeeded',
    completedAt: new Date().toISOString(),
    findings,
    score,
    report,
  };
};
