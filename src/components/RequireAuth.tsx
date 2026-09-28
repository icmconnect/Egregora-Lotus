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

  if (loading && !timedOut) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-quantum-bg">
        <div className="text-text-main">Carregando...</div>
      </div>
    );
  }
  
  if (timedOut || !user) return <Navigate to="/login" replace />;
  if (accessStatus !== 'active') return <Navigate to="/login" replace />;
  
  return <>{children}</>;
};
