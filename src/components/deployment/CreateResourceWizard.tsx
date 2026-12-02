import React, { useState } from 'react';
import { clsx } from 'clsx';
import { useNavigate } from 'react-router-dom';
import { useDeployments } from '../../context/DeploymentContext';
import { startDeploymentSession, addDeploymentStep, updateDeploymentStepStatus, generateDeploymentReport } from '../../lib/deploymentEngine';
import type { ResourceConfiguration } from '../../types/deployment';

interface WizardTab {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface CreateResourceWizardProps {
  resourceType: string;
  tabs: WizardTab[];
  onComplete: (config: ResourceConfiguration) => void;
}

export const CreateResourceWizard: React.FC<CreateResourceWizardProps> = ({
  resourceType,
  tabs,
  onComplete
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [isDeploying, setIsDeploying] = useState(false);
  const [config] = useState<ResourceConfiguration>({});
  
  const { addSession } = useDeployments();
  const navigate = useNavigate();

  const handleNext = () => {
    if (activeTab < tabs.length - 1) {
      setActiveTab(activeTab + 1);
    }
  };

  const handlePrev = () => {
    if (activeTab > 0) {
      setActiveTab(activeTab - 1);
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    
    // Start session
    let session = startDeploymentSession(`Create ${resourceType}`, config);
    
    // Add simulation steps
    session = addDeploymentStep(session, 'Validating template', 'running');
    addSession(session);
    
    await new Promise(r => setTimeout(r, 1000));
    session = updateDeploymentStepStatus(session, session.steps[0].id, 'succeeded');
    
    session = addDeploymentStep(session, 'Creating resource', 'running');
    addSession(session); // update context
    
    await new Promise(r => setTimeout(r, 1500));
    session = updateDeploymentStepStatus(session, session.steps[1].id, 'succeeded');
    
    // Generate Report
    session = generateDeploymentReport(session, resourceType);
    addSession(session);
    
    setIsDeploying(false);
    onComplete(config);
    void navigate(`/deployment/${session.id}`);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#11100f]">
      <div className="flex border-b border-gray-200 dark:border-gray-800 px-6">
        {tabs.map((tab, idx) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(idx)}
            className={clsx(
              'px-4 py-3 text-sm font-medium border-b-2 transition-colors',
              activeTab === idx
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto p-6">
        {tabs[activeTab].content}
      </div>
      
      <div className="border-t border-gray-200 dark:border-gray-800 p-4 flex justify-between bg-gray-50 dark:bg-[#252423]">
        <button
          onClick={handlePrev}
          disabled={activeTab === 0 || isDeploying}
          className="px-4 py-1.5 text-sm bg-white dark:bg-[#323130] border border-gray-300 dark:border-gray-600 rounded-sm disabled:opacity-50"
        >
          Previous
        </button>
        
        {activeTab === tabs.length - 1 ? (
          <button
            onClick={() => void handleDeploy()}
            disabled={isDeploying}
            className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-sm hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            {isDeploying ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Deploying...
              </>
            ) : (
              'Create'
            )}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="px-4 py-1.5 text-sm bg-blue-600 text-white rounded-sm hover:bg-blue-700"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};
