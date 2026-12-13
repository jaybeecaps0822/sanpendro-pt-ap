import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './lib/auth';
import { PreferencesProvider } from './lib/preferences';
import App from './App';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
  },
});

const finishSplash = () => {
  const splash = document.getElementById('apex-splash');
  if (!splash) return;
  splash.classList.add('apex-splash--leaving');
  window.setTimeout(() => splash.classList.add('apex-splash--hidden'), 320);
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);

window.setTimeout(finishSplash, 1500);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () =>
    navigator.serviceWorker
      .register('/sw.js')
      .catch((err) => console.warn('APEX offline shell unavailable', err)),
  );
}
