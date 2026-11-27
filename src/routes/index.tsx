import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import HomePage from '@/pages/HomePage';
import GamePage from '@/pages/GamePage';

function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/game/:slug"
          element={
            <Suspense fallback={<p className="loading-fallback">로딩 중…</p>}>
              <GamePage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export default AppRoutes;