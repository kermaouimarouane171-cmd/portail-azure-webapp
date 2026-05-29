import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AzurePortalProvider } from './context/AzurePortalContext'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AzurePortalProvider>
        <App />
      </AzurePortalProvider>
    </BrowserRouter>
  </StrictMode>,
)
