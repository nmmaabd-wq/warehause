import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { router } from './router';
import { useUIStore } from '@shared/store/uiStore';
import { useEffect } from 'react';

export function App() {
  const { theme } = useUIStore();

  // Sync theme class on every render + on change
  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [theme]);

  // Also apply immediately on first load (before React hydrates)
  const toastBg    = theme === 'dark' ? '#1e2329' : '#ffffff';
  const toastColor = theme === 'dark' ? '#f1f5f9' : '#0f172a';
  const toastBorder = theme === 'dark' ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.08)';

  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        position="top-right"
        gutter={8}
        toastOptions={{
          duration: 3000,
          style: {
            background: toastBg,
            color: toastColor,
            border: toastBorder,
            borderRadius: '0.875rem',
            fontSize: '14px',
            fontFamily: 'Inter, system-ui, sans-serif',
          },
          success: { iconTheme: { primary: '#10b981', secondary: toastBg } },
          error:   { iconTheme: { primary: '#ef4444', secondary: toastBg } },
        }}
      />
    </>
  );
}
