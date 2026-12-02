/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { MissionsProvider } from './context/MissionsContext';
import { RequireAuth } from './components/RequireAuth';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import ModulesHub from './pages/ModulesHub';
import Module1 from './pages/Module1';
import Module2 from './pages/Module2';
import Module3 from './pages/Module3';
import ModuleHorus from './pages/ModuleHorus';
import CheckIn from './pages/CheckIn';
import Timeline from './pages/Timeline';
import History from './pages/History';
import Meditation from './pages/Meditation';
import Admin from './pages/Admin';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import ResetPassword from './pages/ResetPassword';
import AdminDados from './pages/AdminDados';
import PoliticaPrivacidade from './pages/PoliticaPrivacidade';
import TermosServico from './pages/TermosServico';
import Oracle from './pages/Oracle';
import Metacognition from './pages/Metacognition';
import Identity from './pages/Identity';
import { EchoTestPage } from './pages/EchoTestPage';

function ModuleRoute({ children, requiredModule }: { children: React.ReactNode; requiredModule: number }) {
  const { userProfile, loading } = useAppContext();

  if (loading) {
    return <div className="min-h-screen bg-quantum-bg flex items-center justify-center text-gold-amber">Carregando...</div>;
  }

  const currentLevel = userProfile?.unlockedModule || 1;

  if (currentLevel < requiredModule) {
    return <Navigate to={`/app/modulo-${currentLevel}`} replace />;
  }

  return <>{children}</>;
}

function IdentityRoute({ children }: { children: React.ReactNode }) {
  const { userProfile, loading } = useAppContext();

  if (loading) {
    return <div className="min-h-screen bg-quantum-bg flex items-center justify-center text-gold-amber">Carregando...</div>;
  }

  const currentLevel = userProfile?.unlockedModule || 1;

  if (currentLevel < 3) {
    return <Navigate to="/app" replace />;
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
            <Route path="/politica-privacidade" element={<PoliticaPrivacidade />} />
            <Route path="/termos-servico" element={<TermosServico />} />
            <Route path="/privacidade" element={<PoliticaPrivacidade />} />
            <Route path="/servicos" element={<TermosServico />} />
            <Route path="/landing" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/app/*" element={
              <RequireAuth>
                <Layout />
              </RequireAuth>
            }>
              <Route index element={<Dashboard />} />
              <Route path="modulos" element={<ModulesHub />} />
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
              <Route path="modulo-horus" element={<ModuleHorus />} />
              <Route path="oracle" element={<Oracle />} />
              <Route path="oraculo" element={<Navigate to="/app/oracle" replace />} />
              <Route path="metacognicao" element={<Metacognition />} />
              <Route path="identity" element={
                <IdentityRoute>
                  <Identity />
                </IdentityRoute>
              } />
              <Route path="identidade" element={<Navigate to="/app/identity" replace />} />
              <Route path="checkin" element={<CheckIn />} />
              <Route path="historico" element={<History />} />
              <Route path="timeline" element={<Timeline />} />
              <Route path="meditacao" element={<Meditation />} />
              <Route path="teste-eco" element={<EchoTestPage />} />
              <Route path="admin" element={<Admin />} />
              <Route path="admin-dados" element={<AdminDados />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </MissionsProvider>
    </AppProvider>
  );
}
