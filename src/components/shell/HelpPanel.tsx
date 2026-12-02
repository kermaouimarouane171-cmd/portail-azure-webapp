import React from 'react';
import { X, BookOpen, ExternalLink, Lightbulb } from 'lucide-react';

interface HelpPanelProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  content?: React.ReactNode;
}

export const HelpPanel: React.FC<HelpPanelProps> = ({ isOpen, onClose, title = 'Help', content }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white dark:bg-[#1b1a19] border-l border-gray-200 dark:border-gray-800 shadow-2xl z-50 flex flex-col transform transition-transform duration-300">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 bg-[#f3f2f1] dark:bg-[#252423]">
        <h2 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center">
          <Lightbulb className="w-4 h-4 mr-2 text-yellow-500" />
          {title}
        </h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-200 dark:hover:bg-[#323130] rounded-sm transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {content ? content : (
          <div className="text-sm text-gray-600 dark:text-gray-300">
            <p className="mb-4">
              Welcome to the Azure Portal Simulator. This platform is designed to help you learn cloud computing concepts in a safe, simulated environment.
            </p>
            
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 mt-6">Recommended Learning</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Virtual Machines Basics
                </a>
              </li>
              <li>
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Networking Fundamentals
                </a>
              </li>
              <li>
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Azure Documentation
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
