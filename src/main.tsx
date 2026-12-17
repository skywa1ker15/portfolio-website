import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import './styles/base.css';
import './styles/tokens.css';
import './styles/fonts.css';
import './styles/shell.css';
import './styles/exhibits.css';
import './styles/motion.css';
import './styles/fx.css';
import './styles/theme.css';
import './styles/services.css';
import './styles/graphics.css';

const container = document.getElementById('root');
if (!container) throw new Error('Missing #root element');

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Prerendered pages arrive with markup to hydrate; the dev server does not.
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
