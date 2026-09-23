import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  loginWithGoogle, 
  loginWithEmail, 
  loginAnonymously,
  resetPassword
} from '../lib/firebase';
import { getAuth, OAuthProvider, signInWithPopup } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, LogIn, Sparkles, AlertCircle, ArrowLeft, Apple } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';
import QuantumPortalLoader from '../components/QuantumPortalLoader';
import ThemeToggle from '../components/ThemeToggle';

type TabType = 'main' | 'email-login' | 'forgot-password' | 'guest';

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
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guestName, setGuestName] = useState('');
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
        return 'O login foi bloqueado pelo seu navegador. Use E-mail ou Visitante.';
      case 'auth/popup-closed-by-user':
        return 'Login cancelado.';
      case 'auth/operation-not-allowed':
      case 'auth/admin-restricted-operation':
        return 'O login de visitante precisa estar ativo no Console do Firebase (Authentication > Provedores > Anônimo).';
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

  const handleAppleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const provider = new OAuthProvider('apple.com');
      const authInstance = getAuth();
      await signInWithPopup(authInstance, provider);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed' || err.code === 'auth/admin-restricted-operation') {
        setError("O login com Apple requer ativação do provedor Apple no console do Firebase. Para testar sem restrição, acesse via Telefone ou Visitante.");
      } else {
        setError(getFriendlyErrorMessage(err.code || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setError("Por favor, digite seu número de telefone.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginAnonymously(name || 'Usuário Telefone', phone.trim());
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

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginAnonymously(guestName.trim() || 'Visitante');
    } catch (err: any) {
      console.error('Guest login error:', err);
      setError('Erro ao conectar. Verifique sua internet e tente novamente.');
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
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-violet-purple/10 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-neon-cyan/10 blur-[140px]" />
      </div>

      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[420px] bg-quantum-card/95 backdrop-blur-2xl border border-quantum-border p-8 rounded-[2.5rem] relative z-10 shadow-2xl"
      >
        {activeTab !== 'main' ? (
          <Link 
            to="/" 
            className="absolute top-6 left-6 text-text-muted hover:text-gold-amber transition-colors flex items-center gap-1.5 text-xs font-semibold"
            style={{ pointerEvents: 'auto', zIndex: 10, position: 'relative' }}
            title="Voltar para a Landing Page"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </Link>
        ) : (
          <Link 
            to="/" 
            className="absolute top-6 left-6 text-text-muted hover:text-gold-amber transition-colors flex items-center gap-1.5 text-xs font-semibold"
            style={{ pointerEvents: 'auto', zIndex: 10, position: 'relative' }}
            title="Voltar para a Landing Page"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Landing Page</span>
          </Link>
        )}

        <div className="text-center mb-8 mt-4 sm:mt-0">
          <div className="mx-auto mb-5">
            <LotusLogo size="xl" />
          </div>
          <h1 className="text-2xl font-display font-bold text-text-main mb-2 tracking-tight">Portal Egrégora Lotus</h1>
          <p className="text-text-muted text-sm">Acesse sua jornada de evolução.</p>
        </div>

        <p className="text-xs text-text-muted text-center mb-4">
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

        <div className="relative min-h-[220px]">
          <AnimatePresence mode="wait">
            
            {activeTab === 'main' && (
              <motion.div
                key="main"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-3"
              >
                <button 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full py-3.5 bg-quantum-elevated text-text-main hover:bg-quantum-bg border border-quantum-border rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  Continuar com Google
                </button>

                <button 
                  onClick={handleAppleLogin}
                  disabled={loading}
                  className="w-full py-3.5 bg-quantum-elevated text-text-main border border-quantum-border hover:bg-quantum-bg rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-3 cursor-pointer shadow-sm"
                >
                  <Apple className="w-5 h-5 fill-current text-text-main" />
                  Continuar com a Apple
                </button>

                <div className="relative flex py-4 items-center">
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

                <button 
                  onClick={() => setActiveTab('guest')}
                  className="w-full mt-3 py-3.5 bg-violet-purple/10 border border-violet-purple/30 hover:bg-violet-purple/20 rounded-2xl text-xs font-bold text-violet-purple transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-gold-amber" />
                  Entrar como Visitante Anônimo
                </button>
              </motion.div>
            )}

            {activeTab === 'email-login' && (
              <motion.form
                key="email-login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleEmailLogin}
                className="space-y-4"
              >
                <div className="text-center mb-6">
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
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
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
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Acessando...' : 'Entrar'}
                </button>

                <p className="text-center text-xs text-text-muted pt-2">
                  <button type="button" onClick={() => { setActiveTab('forgot-password'); setError(null); }} className="text-neon-cyan font-bold hover:underline cursor-pointer">Esqueceu a senha? Crie sua senha aqui</button>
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
                className="space-y-4"
              >
                <div className="text-center mb-6">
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
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                </button>
              </motion.form>
            )}

            {activeTab === 'email-register' && (
              <motion.form
                key="email-register"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleEmailRegister}
                className="space-y-4"
              >
                <div className="text-center mb-6">
                  <h2 className="text-lg font-bold text-text-main">Criar Nova Conta</h2>
                  <p className="text-xs text-text-muted mt-1">Sua jornada começa aqui.</p>
                </div>

                <div>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Seu Nome"
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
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
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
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
                      placeholder="Senha (mín. 6 caracteres)"
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {loading ? 'Cadastrando...' : 'Criar Conta'}
                </button>
              </motion.form>
            )}

            {activeTab === 'phone' && (
              <motion.form
                key="phone"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handlePhoneLogin}
                className="space-y-4"
              >
                <div className="text-center mb-6">
                  <h2 className="text-lg font-bold text-text-main">Acesso por SMS</h2>
                  <p className="text-xs text-text-muted mt-1">Enviaremos um código para seu celular.</p>
                </div>

                <div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="(DD) 90000-0000"
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-95 rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  Enviar Código SMS
                </button>
              </motion.form>
            )}

            {activeTab === 'guest' && (
              <motion.form
                key="guest"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleGuestLogin}
                className="space-y-4"
              >
                <div className="text-center mb-6">
                  <h2 className="text-lg font-bold text-text-main">Visitante Anônimo</h2>
                  <p className="text-xs text-text-muted mt-1 max-w-[260px] mx-auto">
                    Acesso imediato, perfeito para iOS. Seus dados ficam salvos de forma privada sem necessidade de senha.
                  </p>
                </div>

                <div>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Como quer ser chamado?"
                      className="w-full pl-11 pr-4 py-3.5 bg-quantum-bg border border-quantum-border rounded-2xl text-sm text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-neon-cyan/50 focus:bg-quantum-card transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-quantum-elevated text-text-main hover:bg-quantum-bg border border-quantum-border rounded-2xl font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  {loading ? 'Entrando...' : 'Acessar Agora'}
                </button>
              </motion.form>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
