import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MuseDesktopApp } from './MuseDesktopApp';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MuseDesktopApp className="h-screen w-screen" />
  </StrictMode>
);
