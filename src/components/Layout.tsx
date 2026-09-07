import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  Activity,
  Target, 
  BookOpen, 
  Compass, 
  Home, 
  UserCircle, 
  Calendar, 
  Headphones, 
  Shield, 
  LogOut, 
  Download, 
  Users, 
  X, 
  Sparkles, 
  EyeOff, 
  PhoneCall, 
  ShieldAlert,
  Plus,
  Trash2,
  WifiOff,
  ChevronRight,
  Eye,
  ArrowLeft,
  FileText,
  Menu,
  BrainCircuit,
  Lock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext, PLAN_LIMITS } from '../context/AppContext';
import Login from '../pages/Login';
import { logout } from '../lib/firebase';
import LotusLogo from './LotusLogo';
import { InstallPWA } from './InstallPWA';
import { NotificationBell } from './NotificationBell';
import QuantumPortalLoader from './QuantumPortalLoader';
import { PanicButton } from './PanicButton';
import OnboardingGuide from './OnboardingGuide';
import { TeamMember } from '../types';

const NAV_ITEMS = [
  { path: '/app', icon: Home, label: '🎯 Início / Diagnóstico' },
  { path: '/app/modulo-1', icon: BrainCircuit, label: '🗺 Módulo 1: Desbloqueio Biológico', moduleRequired: 1 },
  { path: '/app/modulo-2', icon: UserCircle, label: '🗺 Módulo 2: Reconfiguração do Campo', moduleRequired: 2 },
  { path: '/app/modulo-3', icon: BookOpen, label: '🗺 Módulo 3: Conexão e Expansão', moduleRequired: 3 },
  { path: '/app/meditacao', icon: Headphones, label: '🧘 Módulo 4: Meditações Quânticas' },
  { path: '/app/timeline', icon: Compass, label: '🔮 Timeline / Sincronicidades' },
  { path: '/app/checkin', icon: Activity, label: '📊 Check-in P+C+S' },
  { path: '/app/oracle', icon: Sparkles, label: '🔮 Oráculo Quântico' },
  { path: '/app/historico', icon: FileText, label: '📜 Histórico Quântico' },
  { path: '/app/teste-eco', icon: ShieldAlert, label: '🧪 Teste do Eco' },
];

const MOBILE_NAV_ITEMS = [
  { path: '/app', icon: Target, label: 'Início' },
  { path: '/app/modulo-1', icon: Compass, label: 'Módulos' },
  { path: '/app/meditacao', icon: Headphones, label: 'Meditações' },
];

export function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showZeroPoint, setShowZeroPoint] = useState(false);
  const [forcePWAInstall, setForcePWAInstall] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [showInAppManual, setShowInAppManual] = useState(false);
  const [activeManualSection, setActiveManualSection] = useState('introducao');

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Team Member Invite Form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<TeamMember['role']>('Auxiliar');
  const [inviteMsg, setInviteMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [inviting, setInviting] = useState(false);

  const { 
    user, 
    loading, 
    userProfile, 
    impersonatedUser, 
    setImpersonatedUser, 
    addTeamMember, 
    removeTeamMember,
    isMasterAdmin,
    effectiveUser
  } = useAppContext();

  const navigate = useNavigate();

  const [showSessionLoader, setShowSessionLoader] = useState(() => {
    return !sessionStorage.getItem('quantum_portal_loader_shown');
  });

  const handlePortalLoaderComplete = () => {
    sessionStorage.setItem('quantum_portal_loader_shown', 'true');
    setShowSessionLoader(false);
  };

  const handleLogout = async () => {
    try {
      setImpersonatedUser(null);
      await logout();
    } catch (e) {
      console.error(e);
    } finally {
      sessionStorage.removeItem('quantum_portal_loader_shown');
      navigate('/login');
    }
  };

  if (loading || showSessionLoader) {
    return <QuantumPortalLoader onComplete={handlePortalLoaderComplete} />;
  }

  // if (!user) {
  //   return <Login />;
  // }

  // Account Blocking Check (Master Admin is immune)
  const isBlocked = userProfile?.status === 'Bloqueado' && !isMasterAdmin;

  if (isBlocked) {
    return (
      <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-white text-center">
        <div className="bg-quantum-card border border-red-500/30 p-8 md:p-12 rounded-3xl max-w-lg w-full shadow-2xl space-y-6 animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center mx-auto text-red-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-display font-bold text-white">Acesso Suspenso</h2>
          
          <p className="text-text-muted text-sm leading-relaxed">
            Acesso temporariamente suspenso devido a pendências na assinatura. Entre em contato com o suporte.
          </p>

          <div className="pt-4 flex flex-col gap-3">
            <a
              href="https://wa.me/5511999999999?text=Ol%C3%A1!%20Meu%20acesso%20est%C3%A1%20suspenso%20e%20gostaria%20de%20regularizar%20minha%20assinatura."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              Falar com o Suporte no WhatsApp
            </a>

            <button
              onClick={handleLogout}
              className="w-full py-3 bg-white/5 hover:bg-white/10 text-white/70 font-semibold text-xs rounded-xl border border-white/10 transition-colors"
            >
              Sair da Conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [...NAV_ITEMS];
  if (isMasterAdmin) {
    navItems.push({ path: '/app/admin', icon: Shield, label: 'Admin' });
  }

  const currentPlan = userProfile?.plan || 'Plano Básico';
  const teamLimit = PLAN_LIMITS[currentPlan] || 2;
  const currentTeamCount = userProfile?.teamMembers?.length || 0;

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setInviteMsg(null);

    const res = await addTeamMember(inviteEmail, inviteName, inviteRole);
    if (res.success) {
      setInviteMsg({ type: 'success', text: res.message });
      setInviteEmail('');
      setInviteName('');
    } else {
      setInviteMsg({ type: 'error', text: res.message });
    }
    setInviting(false);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-quantum-bg text-text-main">
      {/* Impersonation Banner (Master Admin) */}
      {impersonatedUser && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-violet-900 via-purple-800 to-indigo-900 border-b border-violet-400/30 text-white px-4 py-2 flex items-center justify-between text-xs shadow-2xl">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>
              Modo de Personificação Ativo: <strong>Visualizando campo como {impersonatedUser.displayName}</strong> ({impersonatedUser.email})
            </span>
          </div>
          <button
            onClick={() => setImpersonatedUser(null)}
            className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-lg font-bold transition-all cursor-pointer border border-white/20 text-xs"
          >
            <EyeOff className="w-3.5 h-3.5" />
            Sair do modo visualização
          </button>
        </div>
      )}

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-[#4e9f3d]/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-[#d4af37]/5 blur-[120px]" />
      </div>

      {/* Cabeçalho Superior Fixo / Sticky Header */}
      <header className={cn(
        "sticky top-0 z-40 bg-[#172a24]/95 backdrop-blur-md border-b border-[#26423a] px-4 md:px-8 py-3 flex items-center justify-between shadow-lg transition-all",
        impersonatedUser && "mt-10"
      )}>
        {/* Esquerda: Botão Acionador com o conceito da Flor de Lótus (Menu Toggle) */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0f1c18]/80 hover:bg-[#1f3830] border border-[#26423a] text-[#d4af37] transition-all cursor-pointer group active:scale-95 shadow-[0_0_15px_rgba(212,175,55,0.15)]"
            title="Abrir Menu de Navegação"
          >
            {/* Vetor SVG estilizado que funde os três traços ao formato da Flor de Lótus */}
            <svg className="w-6 h-6 fill-[#d4af37] transition-transform duration-300 group-hover:scale-110 shrink-0" viewBox="0 0 24 24">
              <path d="M12 2C10 6 6 8 6 12C6 14.5 8 16.5 10.5 17C10 19 8.5 21 6 22C11 22 13 19 13 17C13 19 15 22 20 22C17.5 21 16 19 15.5 17C18 16.5 20 14.5 20 12C20 8 16 6 14 2C13.3 4 12.7 4 12 2Z" />
              <line x1="4" y1="6" x2="20" y2="6" stroke="#d4af37" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
              <line x1="4" y1="11" x2="20" y2="11" stroke="#d4af37" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            </svg>
            <span className="font-bold text-xs tracking-wider uppercase text-[#d4af37]">Menu</span>
          </button>

          {/* Abas Superiores Rápidas para Desktop (Referência: Google Sites) */}
          <div className="hidden lg:flex items-center gap-1.5 ml-2 border-l border-[#26423a] pl-3">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-onboarding-guide'))}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#f3e5ab] bg-[#d4af37]/15 hover:bg-[#d4af37]/25 border border-[#d4af37]/30 transition-all flex items-center gap-1 cursor-pointer"
              title="Assistir Boas-Vindas e Guia Inicial"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Boas-Vindas</span>
            </button>
            <NavLink
              to="/app"
              end
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-sm" : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-white/5"
                )
              }
            >
              Início
            </NavLink>
            <NavLink
              to="/app/modulo-1"
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-sm" : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-white/5"
                )
              }
            >
              Módulos
            </NavLink>
            <NavLink
              to="/app/meditacao"
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-sm" : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-white/5"
                )
              }
            >
              Meditações
            </NavLink>
            <NavLink
              to="/app/checkin"
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-sm" : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-white/5"
                )
              }
            >
              Check-in
            </NavLink>
            <NavLink
              to="/app/timeline"
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-sm" : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-white/5"
                )
              }
            >
              Timeline
            </NavLink>
            {isMasterAdmin && (
              <NavLink
                to="/app/admin"
                className={({ isActive }) =>
                  cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1",
                    isActive ? "bg-amber-500/25 text-amber-300 border border-amber-500/50" : "text-amber-400/90 hover:text-amber-300 hover:bg-amber-500/10"
                  )
                }
              >
                <Shield className="w-3.5 h-3.5" />
                <span>ADM</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Centro: Título e Identidade Visual da Égrégora */}
        <div className="flex items-center gap-2">
          <LotusLogo size="sm" />
          <h1 className="font-display font-bold text-sm sm:text-base tracking-[0.15em] text-[#d4af37] uppercase">
            EGREGORA LOTUS
          </h1>
        </div>

        {/* Direita: Notificações, Recursos e App PWA */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isMasterAdmin && (
            <NavLink
              to="/app/admin?tab=covers"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-violet-600/30 hover:bg-violet-600/50 border border-violet-400/40 text-violet-200 text-xs font-bold transition-all cursor-pointer shadow-[0_0_10px_rgba(139,92,246,0.2)]"
              title="Upload e Gestão de Capas dos Vídeos"
            >
              <span>📸</span>
              <span className="hidden md:inline">Capas Vídeos</span>
            </NavLink>
          )}
          <NotificationBell />
          <button
            onClick={() => setShowResourcesModal(true)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#f4f4f1] transition-all cursor-pointer"
            title="Central de Recursos"
          >
            <Download className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Recursos</span>
          </button>
          <button
            onClick={() => setForcePWAInstall(true)}
            className="p-2 text-[#d4af37] bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all cursor-pointer"
            title="Instalar Aplicativo PWA"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Overlay de Fundo Escuro para o Drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 cursor-pointer"
          />
        )}
      </AnimatePresence>

      {/* Barra Lateral Escondida (Drawer / Sidebar Retrátil) */}
      <aside
        className={cn(
          "fixed top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-[#172a24] border-r border-[#26423a] z-50 flex flex-col p-6 overflow-y-auto transition-transform duration-300 ease-out shadow-2xl",
          impersonatedUser && "pt-14",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#26423a]">
          <div className="flex items-center gap-2.5">
            <LotusLogo size="sm" />
            <div>
              <h3 className="text-xs font-display font-bold tracking-widest text-[#d4af37] uppercase">NAVEGAÇÃO</h3>
              <p className="text-[10px] text-[#b0bfc0]">Égrégora Lotus</p>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#b0bfc0] hover:text-[#f4f4f1] border border-white/5 transition-all cursor-pointer"
            title="Fechar Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card & Active Plan Badge */}
        <div className="mb-5 p-4 bg-[#0f1c18]/90 border border-[#26423a] rounded-2xl space-y-3">
          <div>
            <p className="text-[10px] text-[#b0bfc0] uppercase tracking-wider font-semibold">Conectado como</p>
            <p className="font-bold text-sm text-[#f4f4f1] truncate" title={effectiveUser?.displayName || effectiveUser?.email || 'Aluno'}>
              {effectiveUser?.displayName || effectiveUser?.email || 'Aluno'}
            </p>
            <p className="text-[11px] text-[#b0bfc0] font-mono truncate">{effectiveUser?.email}</p>
          </div>

          {/* Active Plan Badge */}
          <div className="flex items-center justify-between pt-2 border-t border-[#26423a]">
            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#4e9f3d]/20 text-[#4e9f3d] border border-[#4e9f3d]/40">
              ⚡ {currentPlan}
            </span>
            <button
              onClick={() => { setIsSidebarOpen(false); navigate('/'); }}
              className="text-[10px] font-bold text-[#d4af37] hover:underline cursor-pointer"
            >
              Upgrade
            </button>
          </div>

          {/* Action buttons: Central de Recursos & Invite Team */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => { setIsSidebarOpen(false); setShowResourcesModal(true); }}
              className="py-1.5 px-2 bg-[#d4af37]/10 hover:bg-[#d4af37]/20 text-[11px] font-bold rounded-xl border border-[#d4af37]/30 text-[#d4af37] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3 h-3" />
              Recursos
            </button>

            <button
              onClick={() => { setIsSidebarOpen(false); setShowTeamModal(true); }}
              className="py-1.5 px-2 bg-white/5 hover:bg-white/10 text-[11px] font-bold rounded-xl border border-white/10 text-[#f4f4f1] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3 h-3 text-[#d4af37]" />
              Equipe ({currentTeamCount}/{teamLimit})
            </button>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {isMasterAdmin && (
            <div className="mb-3 p-3 bg-gradient-to-r from-violet-950/80 to-purple-900/60 border border-violet-500/40 rounded-2xl shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-violet-300 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-amber-400" /> Acesso Master
                </span>
                <span className="text-[9px] bg-violet-500/30 text-violet-200 border border-violet-400/40 px-2 py-0.5 rounded-full font-bold">
                  Admin
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NavLink
                  to="/app/admin?tab=covers"
                  onClick={() => setIsSidebarOpen(false)}
                  className="px-2.5 py-2 bg-gradient-to-r from-violet-600 to-neon-cyan text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all text-center"
                >
                  <span>📸 Subir Capas</span>
                </NavLink>
                <NavLink
                  to="/app/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className="px-2.5 py-2 bg-white/10 hover:bg-white/15 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all text-center"
                >
                  <span>⚙️ Painel Geral</span>
                </NavLink>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setIsSidebarOpen(false);
              window.dispatchEvent(new CustomEvent('open-onboarding-guide'));
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold text-[#f3e5ab] bg-[#d4af37]/15 hover:bg-[#d4af37]/25 border border-[#d4af37]/30 group cursor-pointer text-left mb-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4 shrink-0 text-[#d4af37] group-hover:rotate-12 transition-transform" />
            <span className="truncate">✨ Boas-Vindas & Módulos</span>
          </button>

          {navItems.map((item) => {
            const isLocked = item.moduleRequired ? (userProfile?.unlockedModule || 1) < item.moduleRequired : false;

            return isLocked ? (
              <div
                key={item.path}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-white/30 bg-black/20 border border-white/5 cursor-not-allowed text-xs"
                title={`Módulo ${item.moduleRequired} bloqueado. Conclua o módulo anterior para acessar.`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 opacity-50" />
                  <span className="font-medium opacity-50">{item.label}</span>
                </div>
                <Lock className="w-3.5 h-3.5 opacity-50 text-white/30" />
              </div>
            ) : (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/app'}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold group",
                    isActive 
                      ? "bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40 shadow-[0_0_15px_rgba(212,175,55,0.15)]" 
                      : "text-[#b0bfc0] hover:text-[#f4f4f1] hover:bg-[#1f3830]"
                  )
                }
              >
                <item.icon className="w-4 h-4 shrink-0 group-hover:text-[#d4af37] transition-colors" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions in Drawer */}
        <div className="mt-6 pt-4 border-t border-[#26423a] flex flex-col gap-2">
          <button 
            onClick={() => { 
              setIsSidebarOpen(false); 
              window.dispatchEvent(new CustomEvent('open-panic-button')); 
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500/20 to-amber-500/20 border border-red-500/30 text-red-200 font-bold hover:bg-red-500/30 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Activity className="w-4 h-4 text-red-400" />
            <span>Ponto Zero (Pânico / S.O.S)</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[#b0bfc0] hover:text-white hover:bg-white/5 transition-all text-xs cursor-pointer border border-transparent hover:border-white/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal / Main View Container */}
      <main className="flex-1 p-4 sm:p-6 md:p-10 max-w-7xl mx-auto w-full z-10">
        {isOffline && (
          <div className="mb-6 bg-gradient-to-r from-amber-500/20 via-amber-600/10 to-amber-500/20 border border-amber-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-amber-200 shadow-lg text-xs md:text-sm animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>Modo Offline Ativo:</strong> Seus registros, painel e meditações continuam 100% acessíveis e salvos localmente.
              </span>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-500/30 shrink-0 hidden sm:inline">
              Modo Frequencial Local
            </span>
          </div>
        )}
        <Outlet />
      </main>

      {/* Disclaimer Footer */}
      <footer className="mt-auto p-6 text-center text-xs text-text-muted/60 max-w-4xl mx-auto z-10">
        Este aplicativo oferece ferramentas de terapia quântica, autoconhecimento e expansão de consciência. 
        <strong> NÃO substitui tratamento médico, psicológico, psiquiátrico ou qualquer outro cuidado clínico profissional.</strong>
      </footer>

      {/* Team / Auxiliary Invite Modal */}
      <AnimatePresence>
        {showTeamModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTeamModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-lg w-full text-left relative cursor-default shadow-2xl"
            >
              <button
                onClick={() => setShowTeamModal(false)}
                className="absolute top-5 right-5 text-white/50 hover:text-white p-1 rounded-full bg-white/5 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-violet-purple/20 border border-violet-purple/30 flex items-center justify-center text-violet-300">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-white">Membros & Auxiliares</h3>
                  <p className="text-xs text-text-muted">Plano Atual: <strong className="text-neon-cyan">{currentPlan}</strong> ({currentTeamCount}/{teamLimit} membros)</p>
                </div>
              </div>

              {/* Form to Invite */}
              <form onSubmit={handleInviteSubmit} className="my-6 p-4 bg-black/40 border border-white/10 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Convidar Novo Auxiliar</h4>

                <div>
                  <label className="block text-[11px] text-white/70 mb-1">E-mail do Auxiliar *</label>
                  <input
                    type="email"
                    required
                    placeholder="auxiliar@exemplo.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-cyan/50 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-white/70 mb-1">Nome (opcional)</label>
                    <input
                      type="text"
                      placeholder="Nome do membro"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-cyan/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-white/70 mb-1">Função</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-neon-cyan/50"
                    >
                      <option value="Auxiliar">Auxiliar</option>
                      <option value="Co-Facilitador">Co-Facilitador</option>
                      <option value="Membro">Membro</option>
                    </select>
                  </div>
                </div>

                {inviteMsg && (
                  <p className={`text-xs p-2.5 rounded-xl border ${
                    inviteMsg.type === 'success' 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : 'bg-red-500/10 border-red-500/30 text-red-300'
                  }`}>
                    {inviteMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={inviting || currentTeamCount >= teamLimit}
                  className="w-full py-2.5 bg-gradient-to-r from-violet-purple to-neon-cyan hover:opacity-95 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  {inviting ? 'Enviando convite...' : 'Enviar Convite'}
                </button>

                {currentTeamCount >= teamLimit && (
                  <p className="text-[11px] text-amber-300 font-medium text-center pt-1">
                    ⚠️ Você atingiu o limite de auxiliares do seu plano ({teamLimit}). <button type="button" onClick={() => { setShowTeamModal(false); navigate('/'); }} className="underline font-bold cursor-pointer">Faça Upgrade para expandir</button>.
                  </p>
                )}
              </form>

              {/* List of current members */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                <p className="text-xs font-mono text-white/50 uppercase">Membros Cadastrados ({currentTeamCount})</p>
                {currentTeamCount === 0 ? (
                  <p className="text-xs text-white/40 italic p-3 text-center">Nenhum membro auxiliar cadastrado ainda.</p>
                ) : (
                  userProfile?.teamMembers?.map((m) => (
                    <div key={m.id} className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-white">{m.name}</p>
                        <p className="text-[11px] text-white/50 font-mono">{m.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-violet-purple/30 text-violet-300 px-2 py-0.5 rounded-full border border-violet-purple/40 font-bold">
                          {m.role}
                        </span>
                        <button
                          onClick={() => removeTeamMember(m.id)}
                          className="p-1 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                          title="Remover membro"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>



      {/* Floating WhatsApp Support Button */}
      <a
        href="https://wa.me/5512988287707?text=Ol%C3%A1%2C%20estou%20dentro%20do%20aplicativo%20Egr%C3%A9gora%20L%C3%B3tus%20e%20preciso%20de%20suporte."
        target="_blank"
        rel="noopener noreferrer"
        title="Suporte WhatsApp"
        className="fixed bottom-24 left-6 md:bottom-8 md:left-8 z-50 w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-110 active:scale-95 transition-all group"
      >
        <PhoneCall className="w-6 h-6 text-white group-hover:animate-pulse" />
      </a>

      {/* Reactive PWA installation agent */}
      <InstallPWA forceShow={forcePWAInstall} onCloseForce={() => setForcePWAInstall(false)} />

      {/* Global S.O.S Breathing Panic Button */}
      <PanicButton />

      {/* Initial Setup / Onboarding Flow */}
      <OnboardingGuide />

      {/* Central de Recursos & Downloads Modal */}
      <AnimatePresence>
        {showResourcesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowResourcesModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-xl w-full text-left relative cursor-default shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
            >
              <button
                onClick={() => setShowResourcesModal(false)}
                className="absolute top-5 right-5 text-white/50 hover:text-white p-2 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-violet-purple/20 border border-violet-purple/30 flex items-center justify-center text-neon-cyan shrink-0">
                  <Download className="w-5 h-5 text-neon-cyan" />
                </div>
                <div>
                  <h3 className="text-lg font-display font-bold text-white leading-tight">Central de Recursos & Downloads</h3>
                  <p className="text-xs text-text-muted mt-0.5">Manuais, guias e ferramentas de apoio da Égrégora Lotus</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Manual Card */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-violet-purple/30 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-purple/10 border border-violet-purple/20 flex items-center justify-center text-violet-400 mt-0.5 shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Manual do Aluno</h4>
                      <p className="text-xs text-text-muted mt-0.5">Guia oficial completo de navegação, módulos de sabedoria e rituais frequenciais.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setShowResourcesModal(false);
                        setShowInAppManual(true);
                      }}
                      className="px-3 py-2 bg-violet-purple/20 hover:bg-violet-purple/35 text-violet-300 border border-violet-purple/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Visualizar
                    </button>
                    <a
                      href="/manual-do-aluno.md"
                      download
                      className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-colors flex items-center justify-center cursor-pointer"
                      title="Baixar Markdown (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* PWA App Card */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-neon-cyan/30 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan mt-0.5 shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Aplicativo Oficial (PWA)</h4>
                      <p className="text-xs text-text-muted mt-0.5">Instale a plataforma diretamente em sua tela de início sem ocupar espaço de armazenamento.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowResourcesModal(false);
                      setForcePWAInstall(true);
                    }}
                    className="px-4 py-2 bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                  >
                    Instalar
                  </button>
                </div>

                {/* Presentation PDF Card */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-amber-500/30 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mt-0.5 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Plano Matriz & Apresentação</h4>
                      <p className="text-xs text-text-muted mt-0.5">Conheça os bônus, entregáveis e o mapa de transição frequencial completo.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowResourcesModal(false);
                      navigate('/landing');
                    }}
                    className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                  >
                    Ver Planos
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-App Manual Viewer Modal */}
      <AnimatePresence>
        {showInAppManual && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-quantum-bg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-quantum-bg/85 backdrop-blur-md border-b border-quantum-border px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowInAppManual(false);
                    setShowResourcesModal(true);
                  }}
                  className="p-2 hover:bg-white/5 text-text-muted hover:text-white rounded-xl border border-white/5 transition-colors cursor-pointer flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-base md:text-lg font-display font-bold text-white flex items-center gap-2">
                    <span className="text-violet-400">🪷</span> Manual do Aluno — Guia de Uso Oficial
                  </h2>
                  <p className="text-[11px] md:text-xs text-text-muted">Manual interativo completo para navegação e rituais quânticos</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/manual-do-aluno.md"
                  download
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Baixar MD</span>
                </a>
                <button
                  onClick={() => setShowInAppManual(false)}
                  className="p-2 hover:bg-white/5 text-white/50 hover:text-white rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content layout with sidebar navigation */}
            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar Index */}
              <aside className="hidden md:block w-72 border-r border-quantum-border bg-black/20 p-6 overflow-y-auto shrink-0">
                <h3 className="text-[10px] font-bold text-white/40 uppercase tracking-wider font-mono mb-4">Mapeamento do Manual</h3>
                <nav className="space-y-1">
                  {MANUAL_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => setActiveManualSection(sec.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-left text-xs font-semibold group border border-transparent",
                        activeManualSection === sec.id
                          ? "bg-violet-purple/20 text-white border-violet-purple/30 shadow-[0_0_15px_rgba(192,132,252,0.1)] font-bold"
                          : "text-text-muted hover:text-white hover:bg-white/5"
                      )}
                    >
                      <span className="text-base group-hover:scale-110 transition-transform">{sec.icon}</span>
                      <span className="truncate">{sec.title}</span>
                    </button>
                  ))}
                </nav>
              </aside>

              {/* Central Reading Area */}
              <div className="flex-1 flex flex-col overflow-y-auto bg-black/40">
                <div className="p-6 md:p-10 max-w-3xl w-full mx-auto space-y-6">
                  {/* Mobile Navigation Selector */}
                  <div className="md:hidden">
                    <label className="block text-[10px] text-white/50 mb-1.5 uppercase font-mono tracking-wider">Ir para Seção:</label>
                    <select
                      value={activeManualSection}
                      onChange={(e) => setActiveManualSection(e.target.value)}
                      className="w-full bg-quantum-card border border-quantum-border rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-violet-purple/50 font-semibold"
                    >
                      {MANUAL_SECTIONS.map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          {sec.icon} {sec.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Active Section Header */}
                  <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                    <span className="text-3xl">{MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.icon}</span>
                    <h3 className="text-lg md:text-xl font-display font-bold text-white">
                      {MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.title}
                    </h3>
                  </div>

                  {/* Active Section Content */}
                  <div className="text-sm text-text-muted leading-relaxed space-y-4">
                    {MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.content}
                  </div>

                  {/* Bottom Navigation */}
                  <div className="pt-8 border-t border-white/5 flex items-center justify-between gap-4 text-xs font-semibold">
                    {(() => {
                      const currentIndex = MANUAL_SECTIONS.findIndex(s => s.id === activeManualSection);
                      const prevSec = MANUAL_SECTIONS[currentIndex - 1];
                      const nextSec = MANUAL_SECTIONS[currentIndex + 1];

                      return (
                        <>
                          {prevSec ? (
                            <button
                              onClick={() => setActiveManualSection(prevSec.id)}
                              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                              Anterior
                            </button>
                          ) : <div />}

                          {nextSec ? (
                            <button
                              onClick={() => setActiveManualSection(nextSec.id)}
                              className="px-4 py-2.5 bg-violet-purple text-white rounded-xl transition-all hover:bg-violet-purple/95 cursor-pointer flex items-center gap-1.5 active:scale-95 ml-auto"
                            >
                              Próxima Seção
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          ) : <div />}
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MANUAL_SECTIONS = [
  {
    id: "introducao",
    title: "1. Introdução à Égrégora Lotus",
    icon: "🔮",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          A <strong className="text-white">Égrégora Lotus</strong> não é apenas um gerenciador de hábitos ou uma plataforma de cursos convencionais. Trata-se de um <strong className="text-[#00f2ff]">ambiente fechado de reprogramação neuro-vibracional</strong>, projetado matematicamente sob os princípios de alinhamento entre <strong>Pensamento (P), Sentimento (S) e Comportamento (C)</strong>.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🌟</span> Propósito do Ecossistema
        </h4>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-2 pl-2">
          <li><strong className="text-white">Coerência Quântica:</strong> Conectar as intenções mentais com as reações fisiológicas corporais, acelerando a transição de frequência da <em>Persona A</em> para a <em>Persona B</em>.</li>
          <li><strong className="text-white">Consistência Semanal:</strong> Monitorar as microações que constroem a plasticidade neurológica ao longo de cada ciclo de sete dias.</li>
        </ul>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🔑</span> Primeiro Acesso
        </h4>
        <ol className="list-decimal list-inside text-xs text-text-muted space-y-2 pl-2">
          <li>Acesse o endereço web oficial fornecido pela instituição.</li>
          <li>Na página inicial, clique em <strong className="text-white">Acessar Portal</strong> ou <strong className="text-white">Entrar</strong>.</li>
          <li>Insira suas credenciais de e-mail e senha cadastrados ou adquiridos.</li>
        </ol>
      </div>
    )
  },
  {
    id: "landing-page",
    title: "2. Landing Page & Links Externos",
    icon: "🌐",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          A face pública da <strong className="text-white">Égrégora Lotus</strong> foi estruturada como um convite estético e filosófico para novos visitantes, combinando elegância visual, de alta performance e minimalismo refinado.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">💎</span> O Plano Matriz e Entregáveis
        </h4>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-2 pl-2">
          <li><strong className="text-white">Mapeamento Arquetípico:</strong> Módulos de aprendizado dedicados a identificar crenças raiz e o "Teste do Eco".</li>
          <li><strong className="text-white">Roda da Vida Conectada:</strong> Diagnóstico dinâmico com persistência de dados em nuvem.</li>
          <li><strong className="text-white">Ferramenta Ponto Zero:</strong> Prática de coerência cardíaca em tempo real.</li>
        </ul>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">💬</span> Suporte Via WhatsApp (Público)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          No canto inferior direito da Landing Page pública, há um botão flutuante estilizado do WhatsApp que permite tirar dúvidas sobre inscrições com mensagens pré-configuradas de alta conversão.
        </p>
      </div>
    )
  },
  {
    id: "portal-quantico",
    title: "3. O Portal Quântico (Pós-Login)",
    icon: "⛩️",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Toda vez que você inicia uma nova sessão na plataforma, ela bloqueia estímulos visuais externos por alguns segundos para criar um <strong className="text-white">Ritual de Ancoragem</strong> de altíssima coerência frequencial.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🧘‍♀️</span> A Animação da Flor de Lótus
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          A interface renderiza uma animação de pulsação baseada na Geometria Sagrada da Flor de Lótus. Ela expande e contrai em um ritmo de respiração de 4 segundos, preparando o estado fisiológico do aluno.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🔮</span> Frases de Sintonização Ativas
        </h4>
        <p className="text-xs text-text-muted leading-relaxed mb-3">
          Enquanto os dados são carregados do Firestore, o sistema exibe sequencialmente mantras calibradores de foco:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {["Sintonizando campo...", "Calculando matriz de coerência...", "Alinhando frequência...", "Mapeando Identidades...", "Calculando Coerência P+C+S...", "Acessando Portal Quântico..."].map((phrase, i) => (
            <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-neon-cyan font-mono text-center">
              {phrase}
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: "dashboard",
    title: "4. Dashboard & Navegação",
    icon: "📱",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Ao cruzar o portal, o aluno é recebido por uma interface de alta densidade informativa, projetada sob uma estética de luxo escuro com detalhes em ciano neon e roxo violeta.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🔔</span> O Sininho de Notificações (Gaveta Lateral)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          Localizado no cabeçalho superior, ele exibe um contador flutuante vermelho pulsante quando há avisos novos e abre uma <strong>Gaveta Deslizante (Drawer)</strong> elegante com níveis de relevância:
        </p>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-1.5 pl-2">
          <li>🔴 <strong className="text-red-400">Urgente:</strong> Alertas vermelhos piscantes.</li>
          <li>🟡 <strong className="text-amber-400">Importante:</strong> Avisos dourados de destaque.</li>
          <li>🔵 <strong className="text-neon-cyan">Normal:</strong> Comunicados gerais do campo.</li>
        </ul>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">💬</span> Suporte via WhatsApp (Interno para Alunos)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          Para usuários autenticados, o botão de suporte do WhatsApp envia dados customizados do aluno logado, agilizando o acolhimento terapêutico.
        </p>
      </div>
    )
  },
  {
    id: "roda-da-vida",
    title: "5. A Roda da Vida Quântica",
    icon: "🎡",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          A <strong className="text-white">Roda da Vida</strong> é um instrumento matemático de diagnóstico contínuo estruturado em <strong className="text-[#00f2ff]">8 Dimensões Fundamentais da Existência</strong>.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">📊</span> Sliders de Autoavaliação Dinâmica
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          O aluno ajusta o seu nível de satisfação em cada área de 1 a 10. O gráfico radar se deforma instantaneamente em tempo real usando coordenadas cartesianas geradas dinamicamente.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🎯</span> A Área Pivô
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          A plataforma calcula de forma automatizada qual das 8 áreas possui a menor pontuação. Essa é classificada como a sua <strong className="text-amber-300">Área Pivô</strong> — a dimensão que, se alavancada, trará o maior impacto de arrasto positivo para todas as outras.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">💾</span> Microação de Identidade Semanal (Persistência Firestore)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          Abaixo do gráfico, o aluno deve redigir uma ação curta, pragmática e realizável para a semana, focada em restaurar o equilíbrio da sua Área Pivô, a qual é salva no Firestore com persistência garantida.
        </p>
      </div>
    )
  },
  {
    id: "sabedoria",
    title: "6. Módulo de Sabedoria & Player",
    icon: "📚",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          A neuroplasticidade exige conceitos claros e pílulas de conhecimento práticas. O ecossistema organiza as aulas em tópicos objetivos, com duração sugerida de <strong className="text-white">5 a 7 minutos</strong>.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">📺</span> VideoModal (Reprodutor Integrado)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          Para evitar distrações externas de redes sociais ou outras abas, ao clicar no botão de play de uma aula, um modal flutuante de cinema escurece o fundo e exibe o vídeo em alta definição com suporte nativo para YouTube, Vimeo e Eduzz.
        </p>
      </div>
    )
  },
  {
    id: "ponto-zero",
    title: "7. Botão Ponto Zero (Regulação Vagal)",
    icon: "🛑",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Caso o aluno entre em uma crise de estresse, ansiedade ou sinta a reativação intensa da <em>Persona A</em>, o botão vermelho <strong className="text-red-400">"Ponto Zero"</strong> está estrategicamente posicionado no painel para ancoragem biológica imediata.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">🫁</span> O Protocolo de Respiração Quadrada (4-4-4-4)
        </h4>
        <div className="bg-black/30 border border-white/5 rounded-2xl p-4 text-xs text-text-muted space-y-2">
          <p><strong className="text-white">1. Inspirar:</strong> Encher os pulmões de forma consciente por 4 segundos.</p>
          <p><strong className="text-white">2. Reter Cheio:</strong> Manter o ar retido nos pulmões por 4 segundos.</p>
          <p><strong className="text-white">3. Expirar:</strong> Liberar o ar suavemente por 4 segundos.</p>
          <p><strong className="text-white">4. Reter Vazio:</strong> Aguardar por 4 segundos com os pulmões vazios.</p>
        </div>
      </div>
    )
  },
  {
    id: "admin",
    title: "8. Painel Administrativo",
    icon: "👑",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          Os administradores master e facilitadores credenciados possuem acesso a uma central de controle de alta fidelidade e privilégios de impersonação de alunos.
        </p>
        <h4 className="text-sm font-semibold text-white mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-violet-400">📢</span> Envio de Avisos em Massa (Push Broadcast)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          A área administrativa permite a criação de avisos que são persistidos instantaneamente na base de dados Firestore e propagados por meio de notificações push em tempo real para os alunos.
        </p>
      </div>
    )
  },
  {
    id: "pwa",
    title: "9. Guia de Instalação (PWA)",
    icon: "📲",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed">
          O aplicativo utiliza tecnologia PWA, rodando offline, de forma rápida e segura, podendo ser adicionado à sua tela de início em qualquer sistema operacional.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
            <h5 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
              <span>🤖</span> Android (Chrome / Edge)
            </h5>
            <ol className="list-decimal list-inside text-[11px] text-text-muted space-y-1 pl-1">
              <li>Clique no botão de menu do navegador.</li>
              <li>Selecione "Adicionar à Tela inicial" ou "Instalar".</li>
              <li>Confirme no prompt.</li>
            </ol>
          </div>
          <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
            <h5 className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
              <span>🍏</span> iPhone / iOS (Safari)
            </h5>
            <ol className="list-decimal list-inside text-[11px] text-text-muted space-y-1 pl-1">
              <li>Abra o link pelo Safari.</li>
              <li>Toque no botão de Compartilhar <span className="font-mono">[↑]</span>.</li>
              <li>Escolha "Adicionar à Tela de Início" <span className="font-mono">[+]</span>.</li>
            </ol>
          </div>
        </div>
      </div>
    )
  }
];
