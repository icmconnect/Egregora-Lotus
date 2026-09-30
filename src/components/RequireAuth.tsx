import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import React, { useEffect, useState } from 'react';

export const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const { user, accessStatus, loading } = useAppContext();
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(t);
  }, []);

  // Se tem usuário e o status é ativo → libera
  if (user && accessStatus === 'active') {
    return <>{children}</>;
  }

  // Se tem usuário e o status está loading e NÃO passou do timeout → espera
  if (user && accessStatus === 'loading' && !timedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
        <div className="text-text-main animate-pulse">Verificando acesso...</div>
      </div>
    );
  }

  // Se passou do timeout e ainda está loading, assume que o usuário está OK
  // (evita travar)
  if (user && accessStatus === 'loading' && timedOut) {
    console.warn('[RequireAuth] Timeout atingido, liberando acesso assumido');
    return <>{children}</>;
  }

  // Se bloqueado ou expirado → login
  if (user && (accessStatus === 'blocked' || accessStatus === 'expired')) {
    return <Navigate to="/login" replace />;
  }

  // Sem usuário → login
  if (!user && !loading) return <Navigate to="/login" replace />;

  // Fallback
  return (
    <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
      <div className="text-text-main animate-pulse">Sintonizando campo...</div>
    </div>
  );
};
