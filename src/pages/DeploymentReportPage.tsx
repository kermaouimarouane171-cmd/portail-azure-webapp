import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDeployments } from '../context/DeploymentContext';
import { AzureBladeLayout } from '../components/shell/AzureBladeLayout';
import { AzureBreadcrumb } from '../components/shell/AzureBreadcrumb';
import { AiAnalysisPanel } from '../components/deployment/AiAnalysisPanel';
import { DeploymentTimeline } from '../components/deployment/DeploymentTimeline';
import { AlertCircle } from 'lucide-react';

export const DeploymentReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getSession } = useDeployments();
  
  const session = id ? getSession(id) : undefined;

  if (!session) {
    return (
      <AzureBladeLayout title="Deployment Report">
        <div className="p-6 text-center text-gray-500">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-semibold mb-2">Deployment Not Found</h2>
          <p>The requested deployment session could not be found.</p>
          <Link to="/" className="text-blue-600 hover:underline mt-4 inline-block">Return Home</Link>
        </div>
      </AzureBladeLayout>
    );
  }

  return (
    <AzureBladeLayout 
      title={`Deployment Report: ${session.sessionName}`}
      subtitle={`Completed at ${session.completedAt ? new Date(session.completedAt).toLocaleString() : 'N/A'}`}
    >
      <div className="max-w-5xl mx-auto py-6">
        <AzureBreadcrumb 
          items={[
            { label: 'Home', path: '/' },
            { label: 'Deployments', path: '/deployments' },
            { label: session.sessionName }
          ]} 
        />
        
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {session.report && <AiAnalysisPanel report={session.report} />}
          </div>
          
          <div className="bg-white dark:bg-[#252423] border border-gray-200 dark:border-gray-700 rounded-sm p-6">
            <h3 className="font-semibold text-lg mb-4">Deployment Timeline</h3>
            <DeploymentTimeline steps={session.steps} />
          </div>
        </div>
      </div>
    </AzureBladeLayout>
  );
};
