import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import QueryProvider from './shared/providers/QueryProvider.jsx';
// Tailwind globals load FIRST, then the legacy plain-CSS file — this means
// legacy explicit rules (.navbar, .card, button, etc.) still win the cascade
// on any selector Tailwind's preflight also touches, so none of the existing
// pages (Documents/Family/Upload/etc.) visually change until they're
// migrated to Tailwind classes in a future module.
import './styles/globals.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryProvider>
      <BrowserRouter>
        <App />
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      </BrowserRouter>
    </QueryProvider>
  </React.StrictMode>
);
