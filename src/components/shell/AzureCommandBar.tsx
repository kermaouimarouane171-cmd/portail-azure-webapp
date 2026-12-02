import React from 'react';
import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';

export interface CommandBarItem {
  key: string;
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  primary?: boolean;
}

interface AzureCommandBarProps {
  items: CommandBarItem[];
}

export const AzureCommandBar: React.FC<AzureCommandBarProps> = ({ items }) => {
  return (
    <div className="flex flex-wrap items-center gap-1 mb-4 py-2 border-b border-gray-200 dark:border-gray-800">
      {items.map((item) => (
        <button
          key={item.key}
          onClick={item.onClick}
          disabled={item.disabled}
          className={clsx(
            'flex items-center px-3 py-1.5 text-sm transition-colors rounded-sm focus:outline-none focus:ring-2 focus:ring-blue-400',
            item.disabled
              ? 'opacity-50 cursor-not-allowed text-gray-500'
              : item.primary
              ? 'bg-blue-600 hover:bg-blue-700 text-white dark:bg-blue-600 dark:hover:bg-blue-700'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#323130]'
          )}
        >
          {item.icon && <item.icon className="w-4 h-4 mr-2" />}
          {item.label}
        </button>
      ))}
    </div>
  );
};
