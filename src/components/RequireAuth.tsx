import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import React, { useEffect, useState } from 'react';

export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { user, accessStatus, loading } = useAppContext();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 10000);
    return () => clearTimeout(t);
  }, []);

  // Se ainda está carregando e não deu timeout, exibe loading
  if (loading && !timedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
        <div className="text-text-main animate-pulse">Sintonizando campo quântico...</div>
      </div>
    );
  }
  
  // Se passou o tempo limite e não há usuário, vai pro login
  if (!user && timedOut) return <Navigate to="/login" replace />;
  
  // Só redireciona se o status foi confirmado como bloqueado (não é erro de rede)
  if (user && accessStatus === 'blocked' && !loading) {
    // Dar 3s de tolerância antes de redirecionar
    const t = setTimeout(() => {
      window.location.href = '/login';
    }, 3000);
    return (
      <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
        <div className="text-text-main animate-pulse">Verificando acesso...</div>
      </div>
    );
  }

  // Se temos usuário mas o status explicitamente expirado
  if (user && accessStatus === 'expired') {
    return <Navigate to="/login" replace />;
  }

  // Se não há usuário e já acabou o loading
  if (!user && !loading) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
