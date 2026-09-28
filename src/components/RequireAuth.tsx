import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import React from 'react';

export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { user, accessStatus, loading } = useAppContext();
  
  if (loading) return <div className="min-h-screen bg-quantum-bg flex items-center justify-center text-gold-amber">Carregando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (accessStatus === 'blocked' || accessStatus === 'expired') return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
