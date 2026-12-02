import React from 'react';
import type { DeploymentStep } from '../../types/deployment';
import { StatusBadge } from '../ui/StatusBadge';


interface DeploymentTimelineProps {
  steps: DeploymentStep[];
}

export const DeploymentTimeline: React.FC<DeploymentTimelineProps> = ({ steps }) => {
  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={step.id} className="relative">
          {index < steps.length - 1 && (
            <div className="absolute top-6 left-2.5 w-0.5 h-full bg-gray-200 dark:bg-gray-700 -ml-px" />
          )}
          <div className="flex items-start">
            <div className="relative z-10 bg-white dark:bg-[#1b1a19] pt-1 rounded-full">
              <StatusBadge status={step.status} className="!p-0 bg-transparent dark:bg-transparent" />
            </div>
            <div className="ml-4 mt-0.5">
              <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">{step.name}</h4>
              {step.message && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{step.message}</p>
              )}
              {step.startedAt && (
                <p className="text-xs text-gray-400 mt-1">
                  Started: {new Date(step.startedAt).toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
