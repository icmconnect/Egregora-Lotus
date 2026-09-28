import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import React from 'react';

export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { user, accessStatus, loading } = useAppContext();
  
  // Enquanto carrega, mostra tela de loading (NÃO redireciona ainda)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
        <div className="text-text-main">Carregando...</div>
      </div>
    );
  }
  
  // Sem usuário logado → volta para login
  if (!user) return <Navigate to="/login" replace />;
  
  // Sem assinatura ativa → volta para login
  if (accessStatus !== 'active') return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
