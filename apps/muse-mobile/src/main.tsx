import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MuseMobileApp } from './MuseMobileApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MuseMobileApp />
  </StrictMode>
);
