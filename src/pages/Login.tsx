import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  loginWithGoogle, 
  loginWithEmail, 
  resetPassword
} from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';
import QuantumPortalLoader from '../components/QuantumPortalLoader';
import ThemeToggle from '../components/ThemeToggle';

type TabType = 'main' | 'email-login' | 'forgot-password';

export default function Login() {
  const navigate = useNavigate();
  const { user } = useAppContext();
  const [showLoader, setShowLoader] = useState(false);
  
  useEffect(() => {
    if (user) {
      setShowLoader(true);
    }
  }, [user]);

  const [activeTab, setActiveTab] = useState<TabType>('main');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getFriendlyErrorMessage = (code: string) => {
    switch (code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-mail ou senha incorretos.';
      case 'auth/email-already-in-use':
        return 'Este e-mail já está em uso.';
      case 'auth/weak-password':
        return 'A senha deve ter pelo menos 6 caracteres.';
      case 'auth/invalid-email':
        return 'Formato de e-mail inválido.';
      case 'auth/popup-blocked':
        return 'O login foi bloqueado pelo seu navegador.';
      case 'auth/popup-closed-by-user':
        return 'Login cancelado.';
      default:
        if (code && typeof code === 'string' && code.length > 15 && !code.startsWith('auth/')) {
          return code;
        }
        return 'Ocorreu um erro ao tentar acessar. Tente novamente.';
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      setError(getFriendlyErrorMessage(err.code || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Por favor, digite seu e-mail.");
      return;
    }
    if (!password || password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (err: any) {
      console.error(err);
      setError(getFriendlyErrorMessage(err.code || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Por favor, digite seu e-mail.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setError("Verifique seu e-mail para definir uma nova senha.");
    } catch (err: any) {
      console.error(err);
      setError("Erro ao solicitar redefinição de senha. Verifique o e-mail.");
    } finally {
      setLoading(false);
    }
  };

  if (showLoader) {
    return <QuantumPortalLoader onComplete={() => navigate('/app')} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-quantum-bg relative overflow-hidden text-text-main">
      {/* Background ambient lighting effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-terracotta/10 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-gold-amber/10 blur-[140px]" />
      </div>

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>
            <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ maxHeight: '85vh' }}
        className="w-full max-w-sm bg-quantum-card/95 backdrop-blur-2xl border border-quantum-border p-5 rounded-[2.5rem] relative z-10 shadow-2xl overflow-y-auto"
      >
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
          className="absolute top-5 left-5 text-text-muted hover:text-gold-amber transition-colors text-xs font-semibold"
          title="Voltar para a Landing Page"
        >
          ← Landing Page
        </Link>

        <div className="text-center mb-3 mt-3 sm:mt-0">
          <div className="mx-auto mb-2">
            <LotusLogo size="lg" />
          </div>
          <h1 className="text-xl font-display font-bold text-text-main mb-1 tracking-tight">Portal Egrégora Lotus</h1>
          <p className="text-text-muted text-xs">Acesse sua jornada de evolução.</p>
        </div>

        <p className="text-[10px] text-text-muted text-center mb-3">
          Já comprou? Use o <strong className="text-text-main">mesmo email da compra</strong> ao entrar.
        </p>

        {/* Error Message Section */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="p-3 bg-danger-red/10 border border-danger-red/25 text-danger-red text-[11px] rounded-xl flex items-start gap-2 leading-relaxed text-left"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative min-h-[200px]">
          <AnimatePresence mode="wait">
            
            {activeTab === 'main' && (
              <motion.div
                key="main"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-2.5"
              >
                <button 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full py-3 bg-quantum-elevated text-text-main hover:bg-quantum-bg border border-quantum-border rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-sm"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  Continuar com Google
                </button>

                <div className="relative flex py-3 items-center">
                  <div className="flex-grow border-t border-quantum-border"></div>
                  <span className="flex-shrink mx-4 text-[10px] text-text-muted uppercase tracking-widest font-bold">Ou acessar via</span>
                  <div className="flex-grow border-t border-quantum-border"></div>
                </div>

                <div className="flex justify-center">
                  <button 
                    onClick={() => setActiveTab('email-login')}
                    className="py-3 px-8 bg-overlay-soft hover:bg-overlay-medium border border-quantum-border rounded-2xl text-xs font-semibold text-text-main transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                  >
                    <Mail className="w-4 h-4 text-text-muted" />
                    <span>Entrar com E-mail</span>
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'email-login' && (
                <motion.form
                key="email-login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleEmailLogin}
                className="space-y-2"
              >
                <div className="text-center mb-2">
                  <h2 className="text-lg font-bold text-text-main">Login por E-mail</h2>
                  <p className="text-xs text-text-muted mt-1">Bem-vindo de volta.</p>
                </div>

                <div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="E-mail"
                      className="w-full pl-11 pr-4 py-2 bg-quantum-bg border border-quantum-border rounded-xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-gold-amber/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Senha"
                      className="w-full pl-11 pr-4 py-2 bg-quantum-bg border border-quantum-border rounded-xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-gold-amber/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-gradient-to-r from-terracotta to-gold-amber text-white hover:opacity-95 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Acessando...' : 'Entrar'}
                </button>

                <p className="text-center text-xs text-text-muted pt-1">
                  <button type="button" onClick={() => { setActiveTab('forgot-password'); setError(null); }} className="text-gold-amber font-bold hover:underline cursor-pointer">Esqueceu a senha? Crie sua senha aqui</button>
                </p>
              </motion.form>
            )}

            {activeTab === 'forgot-password' && (
              <motion.form
                key="forgot-password"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleForgotPassword}
                className="space-y-3"
              >
                <div className="text-center mb-4">
                  <h2 className="text-lg font-bold text-text-main">Recuperar Senha</h2>
                  <p className="text-xs text-text-muted mt-1">Insira o e-mail da sua compra.</p>
                </div>

                <div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="E-mail da compra"
                      className="w-full pl-11 pr-4 py-3 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-gold-amber/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-terracotta to-gold-amber text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
