import React from 'react';
import type { DeploymentReport } from '../../types/deployment';
import { CheckCircle, Info, ShieldAlert, Zap } from 'lucide-react';
import { clsx } from 'clsx';

interface AiAnalysisPanelProps {
  report: DeploymentReport;
}

export const AiAnalysisPanel: React.FC<AiAnalysisPanelProps> = ({ report }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#252423] border border-gray-200 dark:border-gray-700 rounded-sm p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center">
            <Zap className="w-6 h-6 mr-2 text-blue-500" />
            AI Deployment Analysis
          </h2>
          <div className="text-right">
            <span className="text-sm text-gray-500">Overall Score</span>
            <div className={clsx(
              'text-3xl font-bold',
              report.score >= 80 ? 'text-green-500' : report.score >= 50 ? 'text-yellow-500' : 'text-red-500'
            )}>
              {report.score}/100
            </div>
          </div>
        </div>
        <p className="text-gray-600 dark:text-gray-300">{report.summary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#252423] border border-gray-200 dark:border-gray-700 rounded-sm p-4">
          <h3 className="font-semibold text-lg mb-3 flex items-center">
            <ShieldAlert className="w-5 h-5 mr-2 text-red-500" />
            Security & Governance Issues
          </h3>
          {report.findings.length === 0 ? (
            <p className="text-sm text-green-600 dark:text-green-400 flex items-center">
              <CheckCircle className="w-4 h-4 mr-2" /> No issues detected!
            </p>
          ) : (
            <ul className="space-y-3">
              {report.findings.map((finding) => (
                <li key={finding.id} className="text-sm border-l-2 border-red-500 pl-3">
                  <span className="font-medium">{finding.title}</span>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">{finding.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white dark:bg-[#252423] border border-gray-200 dark:border-gray-700 rounded-sm p-4">
          <h3 className="font-semibold text-lg mb-3 flex items-center">
            <Info className="w-5 h-5 mr-2 text-blue-500" />
            Learning Recommendations
          </h3>
          <ul className="space-y-3">
            {report.learningNotes.length > 0 ? (
              report.learningNotes.map((note, idx) => (
                <li key={idx} className="text-sm flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  <span>{note}</span>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-500">No recommendations. Great job!</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};
