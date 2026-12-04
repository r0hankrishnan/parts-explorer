// Entry point. AI-assisted (Claude); see ATTRIBUTION.md.
import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles/tokens.css'
// Legacy styles from the first prototype. Phase 3 migrates them onto tokens.css and deletes src/styles/legacy/.
import './styles/legacy/tokens.css'
import './styles/legacy/app.css'
import App from './App'

// StrictMode is left off: it mounts components twice in development, which would create two WebGL contexts.
createRoot(document.getElementById('root')!).render(<App />)
