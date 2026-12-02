import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { DeploymentSession } from '../types/deployment';

interface DeploymentContextType {
  sessions: DeploymentSession[];
  addSession: (session: DeploymentSession) => void;
  updateSession: (session: DeploymentSession) => void;
  getSession: (id: string) => DeploymentSession | undefined;
}

const DeploymentContext = createContext<DeploymentContextType | undefined>(undefined);

export const DeploymentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [sessions, setSessions] = useState<DeploymentSession[]>([]);

  const addSession = (session: DeploymentSession) => {
    setSessions((prev) => [...prev, session]);
  };

  const updateSession = (updatedSession: DeploymentSession) => {
    setSessions((prev) =>
      prev.map((session) => (session.id === updatedSession.id ? updatedSession : session))
    );
  };

  const getSession = (id: string) => sessions.find((s) => s.id === id);

  return (
    <DeploymentContext.Provider value={{ sessions, addSession, updateSession, getSession }}>
      {children}
    </DeploymentContext.Provider>
  );
};

// Provider et hook co-localisés à dessein (pattern React idiomatique) ;
// impacte seulement le confort du Fast Refresh en dev, pas la correction en production.
// eslint-disable-next-line react-refresh/only-export-components
export const useDeployments = () => {
  const context = useContext(DeploymentContext);
  if (context === undefined) {
    throw new Error('useDeployments must be used within a DeploymentProvider');
  }
  return context;
};
