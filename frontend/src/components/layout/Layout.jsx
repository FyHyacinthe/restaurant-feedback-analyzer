import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import ErrorBoundary from '../ErrorBoundary';
import Header from './Header';
import TabBar from './TabBar';

export default function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const previous = useRef(pathname);

  // Changement de page : retour en haut et focus sur le contenu (lecteurs d'écran, clavier)
  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        Aller au contenu
      </a>
      <Header />
      <main
        id="contenu"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 focus:outline-none md:px-8 md:pb-10 md:pt-8"
      >
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <TabBar />
    </div>
  );
}
