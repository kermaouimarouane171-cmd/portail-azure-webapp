import React from 'react';
import { Menu, Search, Bell, Settings, HelpCircle, User } from 'lucide-react';

interface AzureTopBarProps {
  onMenuClick?: () => void;
  onSearchClick?: () => void;
  title?: string;
  userEmail?: string;
}

export const AzureTopBar: React.FC<AzureTopBarProps> = ({
  onMenuClick,
  onSearchClick,
  title = 'Microsoft Azure',
  userEmail = 'user@example.com'
}) => {
  return (
    <header className="flex items-center justify-between h-12 bg-[#001428] text-white px-2 sm:px-4 z-50 fixed top-0 w-full">
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="p-2 hover:bg-white/10 rounded-sm transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
          aria-label="Toggle menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="ml-4 font-semibold text-sm hidden sm:block">{title}</span>
      </div>

      <div className="flex-1 max-w-xl mx-4">
        <button
          onClick={onSearchClick}
          className="w-full flex items-center bg-white/10 hover:bg-white/20 text-sm text-gray-300 px-4 py-1.5 rounded-sm border border-white/20 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <Search className="w-4 h-4 mr-2" />
          <span>Search resources, services, and docs (G+/)</span>
        </button>
      </div>

      <div className="flex items-center space-x-1 sm:space-x-2">
        <button className="p-2 hover:bg-white/10 rounded-sm transition-colors" title="Notifications">
          <Bell className="w-5 h-5" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-sm transition-colors hidden sm:block" title="Settings">
          <Settings className="w-5 h-5" />
        </button>
        <button className="p-2 hover:bg-white/10 rounded-sm transition-colors hidden sm:block" title="Help">
          <HelpCircle className="w-5 h-5" />
        </button>
        <div className="flex items-center ml-2 pl-2 border-l border-white/20">
          <div className="hidden md:flex flex-col items-end mr-2 text-xs">
            <span className="font-medium">User</span>
            <span className="text-gray-400 truncate w-24 lg:w-auto">{userEmail}</span>
          </div>
          <button className="p-1.5 hover:bg-white/10 rounded-full transition-colors bg-[#0078D4] text-white">
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
