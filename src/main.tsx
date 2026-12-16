import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/landing.css';
import { App } from './App';
import { installClientSecurityGuard, isAuthorizedHost } from './security/clientGuard';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Could not find #root mount node');
}

if (!isAuthorizedHost()) {
  rootEl.textContent = 'VOID V2 — Dominio no autorizado.';
} else {
  installClientSecurityGuard();
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
