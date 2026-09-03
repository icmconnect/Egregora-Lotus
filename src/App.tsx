/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { MissionsProvider } from './context/MissionsContext';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Module1 from './pages/Module1';
import Module2 from './pages/Module2';
import Module3 from './pages/Module3';
import CheckIn from './pages/CheckIn';
import Timeline from './pages/Timeline';
import History from './pages/History';
import Meditation from './pages/Meditation';
import Admin from './pages/Admin';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import { EchoTestPage } from './pages/EchoTestPage';

function ModuleRoute({ children, requiredModule }: { children: React.ReactNode, requiredModule: number }) {
  const { userProfile, loading } = useAppContext();

  if (loading) {
    return <div className="min-h-screen bg-quantum-bg flex items-center justify-center text-neon-cyan">Carregando...</div>;
  }

  const currentLevel = userProfile?.unlockedModule || 1;

  if (currentLevel < requiredModule) {
    // If they try to access a locked module, redirect to their highest unlocked module or dashboard
    return <Navigate to={`/app/modulo-${currentLevel}`} replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AppProvider>
      <MissionsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/app" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="modulo-1" element={
                <ModuleRoute requiredModule={1}>
                  <Module1 />
                </ModuleRoute>
              } />
              <Route path="modulo-2" element={
                <ModuleRoute requiredModule={2}>
                  <Module2 />
                </ModuleRoute>
              } />
              <Route path="modulo-3" element={
                <ModuleRoute requiredModule={3}>
                  <Module3 />
                </ModuleRoute>
              } />
              <Route path="checkin" element={<CheckIn />} />
              <Route path="historico" element={<History />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="meditacao" element={<Meditation />} />
              <Route path="teste-eco" element={<EchoTestPage />} />
              <Route path="admin" element={<Admin />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </MissionsProvider>
    </AppProvider>
  );
}
