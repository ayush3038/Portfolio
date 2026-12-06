import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PostHogProvider } from '@posthog/react';
import App from './App';
import { initAnalytics } from './lib/analytics';
import './styles/global.css';

const posthogClient = initAnalytics();

const appTree = posthogClient ? (
  <PostHogProvider client={posthogClient}>
    <App />
  </PostHogProvider>
) : (
  <App />
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>{appTree}</StrictMode>,
);
