import React from 'react';
import { clsx } from 'clsx';
import { NavLink } from 'react-router-dom';
import { Home, Layers, Database, HardDrive, Server, Shield, Network, Monitor, BookOpen } from 'lucide-react';

interface SidebarItem {
  name: string;
  path: string;
  icon: React.ElementType;
}

const mainItems: SidebarItem[] = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'All resources', path: '/resources', icon: Layers },
  { name: 'Resource groups', path: '/resource-groups', icon: Layers },
];

const resourceItems: SidebarItem[] = [
  { name: 'Virtual machines', path: '/virtual-machines', icon: Server },
  { name: 'Storage accounts', path: '/storage', icon: HardDrive },
  { name: 'SQL databases', path: '/sql', icon: Database },
  { name: 'Virtual networks', path: '/virtual-networks', icon: Network },
];

const managementItems: SidebarItem[] = [
  { name: 'Monitor', path: '/monitor', icon: Monitor },
  { name: 'Security', path: '/security', icon: Shield },
  { name: 'Deployments', path: '/deployments', icon: BookOpen },
];

interface AzureSidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const AzureSidebar: React.FC<AzureSidebarProps> = ({ isOpen, onClose }) => {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed md:sticky top-12 left-0 h-[calc(100vh-48px)] bg-white dark:bg-[#1b1a19] border-r border-gray-200 dark:border-gray-800 transition-all duration-300 z-40 overflow-y-auto w-64',
          !isOpen && '-translate-x-full md:translate-x-0 md:w-16 hover:w-64'
        )}
      >
        <div className="py-2 flex flex-col">
          <SidebarSection items={mainItems} collapsed={!isOpen} />
          
          <div className="my-2 border-t border-gray-200 dark:border-gray-800" />
          
          <SidebarSection items={resourceItems} collapsed={!isOpen} title="Resources" />
          
          <div className="my-2 border-t border-gray-200 dark:border-gray-800" />
          
          <SidebarSection items={managementItems} collapsed={!isOpen} title="Management" />
        </div>
      </aside>
    </>
  );
};

interface SidebarSectionProps {
  items: SidebarItem[];
  collapsed: boolean;
  title?: string;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({ items, collapsed, title }) => (
  <div className="flex flex-col">
    {title && (
      <div className={clsx(
        'px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider',
        collapsed && 'md:hidden group-hover:block'
      )}>
        {title}
      </div>
    )}
    {items.map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        className={({ isActive }) =>
          clsx(
            'flex items-center px-4 py-2.5 text-sm transition-colors',
            isActive
              ? 'bg-blue-50 dark:bg-[#2b2a29] text-blue-600 dark:text-blue-400 border-l-2 border-blue-600 dark:border-blue-400'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#323130] border-l-2 border-transparent'
          )
        }
      >
        <item.icon className="w-5 h-5 min-w-[20px]" />
        <span className={clsx('ml-4 whitespace-nowrap', collapsed && 'md:hidden group-hover:block')}>
          {item.name}
        </span>
      </NavLink>
    ))}
  </div>
);
