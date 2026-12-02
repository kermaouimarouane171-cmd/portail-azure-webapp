import React from 'react';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text }) => {
  return (
    <div className="group relative inline-flex items-center">
      <Info className="w-4 h-4 text-[#0078d4] dark:text-[#3399ff] cursor-help ml-1" />
      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-white dark:bg-[#323130] text-[#323130] dark:text-white text-sm rounded shadow-lg border border-gray-200 dark:border-gray-700 w-64 z-50 pointer-events-none">
        {text}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-white dark:border-t-[#323130]"></div>
      </div>
    </div>
  );
};
