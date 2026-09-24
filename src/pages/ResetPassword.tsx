import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { confirmPasswordReset, verifyPasswordResetCode, getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get('oobCode');
  
  useEffect(() => {
    console.log('[ResetPassword] URL completa:', window.location.href);
    console.log('[ResetPassword] oobCode:', new URLSearchParams(window.location.search).get('oobCode'));
  }, []);
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }
    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (!oobCode) {
      setError("Código de redefinição inválido.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const auth = getAuth();
      // 1. Validar e confirmar reset
      const email = await verifyPasswordResetCode(auth, oobCode);
      await confirmPasswordReset(auth, oobCode, password);
      
      // 2. Login automático
      await signInWithEmailAndPassword(auth, email, password);
      
      setSuccess(true);
      setTimeout(() => navigate('/app'), 1500);
    } catch (err: any) {
      console.error(err);
      setError("Link expirado ou inválido. Por favor, solicite um novo na tela de login.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-text-main">
        <div className="bg-quantum-card p-8 rounded-3xl border border-quantum-border text-center max-w-md w-full">
          <CheckCircle className="w-16 h-16 text-gold-amber mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Senha redefinida!</h2>
          <p className="text-text-muted">Redirecionando para o login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-text-main">
      <div className="bg-quantum-card p-8 rounded-3xl border border-quantum-border max-w-md w-full">
        <div className="text-center mb-6">
          <LotusLogo size="md" />
          <h2 className="text-xl font-bold mt-4">Definir Nova Senha</h2>
          <Link 
            to="/"
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '8px',
              cursor: 'pointer',
              pointerEvents: 'auto',
              zIndex: 100,
              position: 'relative'
            }}
            className="text-xs text-text-muted hover:text-gold-amber mt-4 block"
          >
            ← Voltar à página inicial
          </Link>
        </div>

        {error && (
          <div className="bg-red-900/20 text-red-400 p-3 rounded-xl mb-4 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Nova Senha"
                className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm focus:outline-none focus:border-gold-amber/50 transition-all"
              />
            </div>
          </div>
          <div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input 
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirmar Nova Senha"
                className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm focus:outline-none focus:border-gold-amber/50 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-terracotta to-gold-amber text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Definir Senha'}
          </button>
        </form>
      </div>
    </div>
  );
}
