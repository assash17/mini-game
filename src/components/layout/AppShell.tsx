import { Link, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';

type AppShellProps = {
  children: ReactNode;
};

function AppShell({ children }: AppShellProps) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <h1 className="app-shell__title">mini-game</h1>
        {!isHome && (
          <Link to="/" className="app-shell__back">
            ← 홈으로
          </Link>
        )}
      </header>
      <main>{children}</main>
    </div>
  );
}

export default AppShell;