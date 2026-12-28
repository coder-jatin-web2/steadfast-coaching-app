import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Detect Capacitor / Android WebView so edge-to-edge status bar never overlaps headers
if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
  const isCapacitorNative = Boolean(window.Capacitor?.isNativePlatform?.());
  const isAndroidWebView = /Android/i.test(navigator.userAgent) && /;\s*wv\)/i.test(navigator.userAgent);
  if (isCapacitorNative || isAndroidWebView) {
    document.documentElement.classList.add('sf-android-app');
  }
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
