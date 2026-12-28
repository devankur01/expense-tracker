import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ui/ErrorBoundary.tsx'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root mount element "#root" was not found.')
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary
      scope="Root"
      title="Application error"
      description="An unexpected error occurred. Try reloading or recovering the view."
    >
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
