import React from 'react';
import { clsx } from 'clsx';
import { X } from 'lucide-react';

interface AzureBladeLayoutProps {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  children: React.ReactNode;
  rightPanel?: React.ReactNode;
  isRightPanelOpen?: boolean;
  onCloseRightPanel?: () => void;
  className?: string;
}

export const AzureBladeLayout: React.FC<AzureBladeLayoutProps> = ({
  title,
  subtitle,
  icon: Icon,
  children,
  rightPanel,
  isRightPanelOpen = false,
  onCloseRightPanel,
  className
}) => {
  return (
    <div className={clsx('flex h-full w-full overflow-hidden bg-white dark:bg-[#11100f]', className)}>
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        <div className="px-6 py-4">
          <div className="flex items-center mb-4">
            {Icon && <Icon className="w-8 h-8 mr-4 text-blue-500" />}
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
              {subtitle && <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>
          </div>
          {children}
        </div>
      </div>
      
      {rightPanel && isRightPanelOpen && (
        <div className="w-96 flex-shrink-0 border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1b1a19] flex flex-col shadow-xl z-20 transition-all">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
            <h2 className="font-semibold text-sm">Details</h2>
            {onCloseRightPanel && (
              <button 
                onClick={onCloseRightPanel}
                className="p-1 hover:bg-gray-100 dark:hover:bg-[#323130] rounded-sm transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {rightPanel}
          </div>
        </div>
      )}
    </div>
  );
};
