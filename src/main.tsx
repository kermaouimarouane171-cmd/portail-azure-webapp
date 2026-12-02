import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AzurePortalProvider } from './context/AzurePortalContext'
import { DeploymentProvider } from './context/DeploymentContext'
import { LabProvider } from './context/LabContext'
import { AuthProvider } from './context/AuthContext'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AzurePortalProvider>
          <DeploymentProvider>
            <LabProvider>
              <App />
            </LabProvider>
          </DeploymentProvider>
        </AzurePortalProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
