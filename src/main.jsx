import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Self-hosted fonts (latin subsets only): Figtree for body text, Damion as the script
// accent stand-in until a Nexa Script webfont license is confirmed.
import '@fontsource/figtree/latin-400.css';
import '@fontsource/figtree/latin-600.css';
import '@fontsource/figtree/latin-700.css';
import '@fontsource/damion/latin-400.css';
import './styles/base.css';
import './styles/ui.css';
import './styles/sections.css';
import './styles/extras.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
