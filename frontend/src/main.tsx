import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import ThemeProvider from './contexts/ThemeProvider';
import { AuthProvider } from './contexts/AuthProvider';
import ToastProvider from './contexts/ToastProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
    <ToastProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
