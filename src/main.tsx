import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/landing.css';
import { App } from './App';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Could not find #root mount node');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>
);
