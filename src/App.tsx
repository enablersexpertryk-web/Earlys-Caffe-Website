import { useState, useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { StoreProvider } from './context/StoreContext';
import { Storefront } from './components/Storefront';
import { AdminPortal } from './components/AdminPortal';

function getIsAdminPath(): boolean {
  return window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin';
}

export default function App() {
  const [adminView, setAdminView] = useState<boolean>(getIsAdminPath);

  useEffect(() => {
    const sync = () => setAdminView(getIsAdminPath());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setAdminView(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openStore = () => {
    window.history.pushState({}, '', '/');
    setAdminView(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  return (
    <ErrorBoundary>
      <ToastProvider>
        <StoreProvider>
          {adminView ? (
            <AdminPortal onBackToStore={openStore} />
          ) : (
            <Storefront onOpenAdmin={openAdmin} />
          )}
        </StoreProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
