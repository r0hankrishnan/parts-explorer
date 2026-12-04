// Entry point.
import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/tokens.css'
import './styles/app.css'
import App from './App'
import { CrashFallback } from './pages/CrashFallback'

// StrictMode is left off: it mounts components twice in development, which would create two WebGL contexts.
createRoot(document.getElementById('root')!).render(
  <CrashFallback>
    <App />
  </CrashFallback>,
)
