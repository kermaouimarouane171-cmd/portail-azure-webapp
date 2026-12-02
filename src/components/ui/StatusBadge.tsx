import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle, XCircle, AlertTriangle, Clock } from 'lucide-react';

export type StatusType = 'succeeded' | 'failed' | 'warning' | 'running' | 'pending' | 'stopped';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const normalizedStatus = status.toLowerCase();

  const getIcon = () => {
    switch (normalizedStatus) {
      case 'succeeded':
      case 'running':
        return <CheckCircle className="w-4 h-4 mr-1 text-green-500" />;
      case 'failed':
      case 'stopped':
        return <XCircle className="w-4 h-4 mr-1 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 mr-1 text-yellow-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 mr-1 text-blue-500" />;
      default:
        return <CheckCircle className="w-4 h-4 mr-1 text-gray-500" />;
    }
  };

  const getStyles = () => {
    switch (normalizedStatus) {
      case 'succeeded':
      case 'running':
        return 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
      case 'failed':
      case 'stopped':
        return 'text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
      case 'warning':
        return 'text-yellow-700 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'pending':
        return 'text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'text-gray-700 bg-gray-100 dark:bg-gray-800 dark:text-gray-400';
    }
  };

  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', getStyles(), className)}>
      {getIcon()}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};
