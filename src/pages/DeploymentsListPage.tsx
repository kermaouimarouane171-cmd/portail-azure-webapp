import React from 'react';
import { useDeployments } from '../context/DeploymentContext';
import { AzureBladeLayout } from '../components/shell/AzureBladeLayout';
import { ResourceTable, type Column } from '../components/ui/ResourceTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import type { StatusType } from '../components/ui/StatusBadge';
import type { DeploymentSession } from '../types/deployment';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export const DeploymentsListPage: React.FC = () => {
  const { sessions } = useDeployments();
  const navigate = useNavigate();

  const columns: Column<DeploymentSession>[] = [
    {
      key: 'sessionName',
      header: 'Deployment Name',
      render: (item) => <span className="font-medium text-blue-600 dark:text-blue-400">{item.sessionName}</span>
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => <StatusBadge status={item.status as StatusType} />
    },
    {
      key: 'startedAt',
      header: 'Started At',
      render: (item) => new Date(item.startedAt).toLocaleString()
    },
    {
      key: 'score',
      header: 'Score',
      render: (item) => item.score !== undefined ? `${item.score}/100` : '-'
    }
  ];

  return (
    <AzureBladeLayout title="Deployments" icon={BookOpen}>
      <div className="py-4">
        <ResourceTable
          data={sessions}
          columns={columns}
          keyExtractor={(item) => item.id}
          onRowClick={(item) => void navigate(`/deployment/${item.id}`)}
          emptyMessage="No deployments found. Create a resource to see deployments here."
        />
      </div>
    </AzureBladeLayout>
  );
};
