import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface AzureBreadcrumbProps {
  items: BreadcrumbItem[];
}

export const AzureBreadcrumb: React.FC<AzureBreadcrumbProps> = ({ items }) => {
  return (
    <nav className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-4 overflow-x-auto whitespace-nowrap">
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && <ChevronRight className="w-4 h-4 mx-1 flex-shrink-0" />}
          {item.path && index < items.length - 1 ? (
            <Link
              to={item.path}
              className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className={index === items.length - 1 ? 'font-semibold text-gray-900 dark:text-gray-100' : ''}>
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
