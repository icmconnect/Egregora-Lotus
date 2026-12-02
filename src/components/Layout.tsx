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
  Lock,
  Brain,
  Fingerprint,
  Layers
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext, PLAN_LIMITS, isAdminEmail } from '../context/AppContext';
import BlockedAccess from '../pages/BlockedAccess';
import Login from '../pages/Login';
import { logout } from '../lib/firebase';
import LotusLogo from './LotusLogo';
import { InstallPWA } from './InstallPWA';
import { NotificationBell } from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import QuantumPortalLoader from './QuantumPortalLoader';
import { PanicButton } from './PanicButton';
import OnboardingGuide from './OnboardingGuide';
import { useGuestTimer } from '../hooks/useGuestTimer';
import GuestUpsellModal from './GuestUpsellModal';
import { TeamMember } from '../types';
import { PremiumIcon } from './PremiumIcon';

const WHATSAPP_NUMBER = (import.meta as any).env.VITE_WHATSAPP_SUPPORT || '5512988287707';

const NAV_ITEMS: Array<{ path: string; icon?: any; label: string; iconUrl?: string; moduleRequired?: number }> = [
  { path: '/app', icon: Home, label: 'Início', iconUrl: 'https://i.ibb.co/qF2ttGtX/A-minimalist-line-art-illustration-of-a-golden-lotus-flower.jpg' },
  { path: '/app/modulo-1', icon: BrainCircuit, label: 'Módulo 1: Desbloqueio Biológico', iconUrl: 'https://i.ibb.co/xqQLx35W/A-minimalist-line-art-illustration-of-a-human-brain-with-gol.jpg' },
  { path: '/app/modulo-2', icon: Layers, label: 'Módulo 2: Reconfiguração do Campo', iconUrl: 'https://i.ibb.co/qLSztXkr/A-minimalist-sacred-geometry-illustration-of-concentric-toro.jpg' },
  { path: '/app/modulo-3', icon: BookOpen, label: 'Módulo 3: Conexão e Expansão', iconUrl: 'https://i.ibb.co/0RWHsYdP/A-minimalist-line-art-illustration-of-a-human-silhouette-in.jpg' },
  { path: '/app/meditacao', icon: Headphones, label: 'Módulo 4: Meditações Quânticas', iconUrl: 'https://i.ibb.co/sp9N0JxT/A-minimalist-line-art-illustration-of-a-seated-meditating-fi.jpg' },
  { path: '/app/modulo-horus', label: 'Módulo Hórus', iconUrl: 'https://res.cloudinary.com/omdvcma9/image/upload/v1796243352/horus-icon.jpg' },
  { path: '/app/metacognicao', icon: Brain, label: 'Espaço da Metacognição', iconUrl: 'https://i.ibb.co/MxmSWcMf/A-minimalist-line-art-illustration-of-a-human-head-profile-w.jpg' },
  { path: '/app/identity', icon: Fingerprint, label: 'Mapeamento de Identidade', iconUrl: 'https://i.ibb.co/fPB0YSS/A-minimalist-line-art-illustration-of-two-overlapping-silhou.jpg' },
  { path: '/app/oracle', icon: Compass, label: 'Oráculo Quântico', iconUrl: 'https://i.ibb.co/sdqqjMpt/A-minimalist-sacred-geometry-illustration-of-an-all-seeing-e.jpg' },
];

const MOBILE_NAV_ITEMS = [
  { path: '/app', icon: Target, label: 'Início' },
  { path: '/app/modulos', icon: Compass, label: 'Módulos' },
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
    accessStatus,
    userProfile, 
    impersonatedUser, 
    setImpersonatedUser, 
    addTeamMember, 
    removeTeamMember,
    isMasterAdmin,
    effectiveUser
  } = useAppContext();

  const guestTimer = useGuestTimer();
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

  // 1. Bloqueio de acesso por assinatura (Eduzz / Regra de Negócio)
  if (!isMasterAdmin && (accessStatus === 'blocked' || accessStatus === 'expired')) {
    return <BlockedAccess reason={accessStatus} />;
  }

  // 2. Carregamento inicial do estado / portal
  if (accessStatus === 'loading' || loading || showSessionLoader) {
    return <QuantumPortalLoader onComplete={handlePortalLoaderComplete} />;
  }

  // Account Blocking Check (Master Admin is immune)
  const isBlocked = userProfile?.status === 'Bloqueado' && !isMasterAdmin;

  if (isBlocked) {
    return (
      <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-text-main text-center">
        <div className="bg-quantum-card border border-danger-red/30 p-8 md:p-12 rounded-3xl max-w-lg w-full shadow-2xl space-y-6 animate-in zoom-in-95">
          <div className="w-16 h-16 rounded-2xl bg-danger-red/20 border border-danger-red/40 flex items-center justify-center mx-auto text-danger-red">
            <ShieldAlert className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-display font-bold text-text-main">Acesso Suspenso</h2>
          
          <p className="text-text-muted text-sm leading-relaxed">
            Acesso temporariamente suspenso devido a pendências na assinatura. Entre em contato com o suporte.
          </p>

          <div className="pt-4 flex flex-col gap-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá! Meu acesso está suspenso e gostaria de regularizar minha assinatura.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 bg-success-green hover:opacity-90 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              Falar com o Suporte no WhatsApp
            </a>

            <button
              onClick={handleLogout}
              className="w-full py-3 bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main font-semibold text-xs rounded-xl border border-quantum-border transition-colors cursor-pointer"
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
    navItems.push({ path: '/app/admin', icon: Shield, label: 'Admin', iconUrl: 'https://i.ibb.co/wZyZcrtM/A-minimalist-line-art-illustration-of-a-golden-crown-made-of.jpg' });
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
    <div className="min-h-screen flex flex-col relative bg-quantum-bg text-text-main">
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
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-terracotta/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-gold-amber/5 blur-[120px]" />
      </div>

      {/* Cabeçalho Superior Fixo / Sticky Header */}
      <header className={cn(
        "sticky top-0 z-40 bg-quantum-card/95 backdrop-blur-md border-b border-quantum-border px-3 md:px-8 py-2.5 md:py-3 flex items-center justify-between gap-2 shadow-sm transition-all",
        impersonatedUser && "mt-10"
      )}>
        {/* Esquerda: Botão Acionador com o conceito da Flor de Lótus (Menu Toggle) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-quantum-bg/80 hover:bg-quantum-elevated border border-quantum-border text-gold-amber transition-all cursor-pointer group active:scale-95 shadow-sm"
            title="Abrir Menu de Navegação"
          >
            {/* Vetor SVG estilizado que funde os três traços ao formato da Flor de Lótus */}
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 md:w-6 md:h-6 text-gold-amber transition-transform duration-300 group-hover:scale-110 shrink-0">
              <path d="M12 2C11 5 9 6.5 9 9c0 1.5 1 3 3 3s3-1.5 3-3c0-2.5-2-4-3-7z" fill="currentColor" opacity="0.95"/>
              <path d="M6 6c-.5 3 0 5 1.5 6.5C8.5 13.5 10 14 12 14s3.5-.5 4.5-1.5C18 11 18.5 9 18 6c-2 1-3.5 2-4 3.5C13.5 8 13 7 12 6c-1 1-1.5 2-2 3.5C9.5 8 8 7 6 6z" fill="currentColor" opacity="0.75"/>
              <path d="M2 12c1 4 4 7 8 8-1.5-2-2-4-2-6-2 0-4-1-6-2z" fill="currentColor" opacity="0.55"/>
              <path d="M22 12c-1 4-4 7-8 8 1.5-2 2-4 2-6 2 0 4-1 6-2z" fill="currentColor" opacity="0.55"/>
            </svg>
            <span className="font-bold text-xs tracking-wider uppercase text-gold-amber">Menu</span>
          </button>

          {/* Abas Superiores Rápidas para Desktop (Referência: Google Sites) */}
          <div className="hidden lg:flex items-center gap-1.5 ml-2 border-l border-quantum-border pl-3">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-onboarding-guide'))}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gold-amber bg-gold-amber/15 hover:bg-gold-amber/25 border border-gold-amber/30 transition-all flex items-center gap-1 cursor-pointer"
              title="Assistir Boas-Vindas e Guia Inicial"
            >
              <Sparkles className="w-3.5 h-3.5 text-gold-amber" />
              <span>Boas-Vindas</span>
            </button>
            <NavLink
              to="/app"
              end
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                  isActive ? "bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm" : "text-text-muted hover:text-text-main hover:bg-quantum-elevated"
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
                  isActive ? "bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm" : "text-text-muted hover:text-text-main hover:bg-quantum-elevated"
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
                  isActive ? "bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm" : "text-text-muted hover:text-text-main hover:bg-quantum-elevated"
                )
              }
            >
              Meditações
            </NavLink>
            {isMasterAdmin && (
              <NavLink
                to="/app/admin"
                className={({ isActive }) =>
                  cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1",
                    isActive ? "bg-gold-amber/25 text-gold-amber border border-gold-amber/50" : "text-gold-amber/90 hover:text-gold-amber hover:bg-gold-amber/10"
                  )
                }
              >
                <Shield className="w-3.5 h-3.5" />
                <span>ADM</span>
              </NavLink>
            )}
          </div>
        </div>

        {/* Centro: Título e Identidade Visual da Egrégora (Centralizado e sem estouro) */}
        <div className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 min-w-0">
          <LotusLogo size="sm" />
          <h1 className="font-display font-bold text-xs sm:text-base tracking-normal text-gold-amber truncate">
            Egrégora Lotus
          </h1>
        </div>

        {/* Direita: Notificações, Tema, Recursos e App PWA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Botão Manual Mobile — visível APENAS para Admin Master */}
          {isMasterAdmin && (
            <button
              type="button"
              onClick={() => setShowInAppManual(true)}
              className="flex md:hidden items-center gap-1 px-2 py-1.5 rounded-xl bg-gold-amber/10 hover:bg-gold-amber/20 border border-gold-amber/30 text-gold-amber text-xs font-semibold cursor-pointer transition-all active:scale-95"
              title="Manual do Aluno"
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-amber shrink-0" />
              <span className="hidden sm:inline">Manual</span>
            </button>
          )}

          {isMasterAdmin && (
            <NavLink
              to="/app/admin?tab=covers"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-terracotta/20 hover:bg-terracotta/30 border border-terracotta/30 text-terracotta text-xs font-bold transition-all cursor-pointer shadow-sm"
              title="Upload e Gestão de Capas dos Vídeos"
            >
              <span>Capas Vídeos</span>
            </NavLink>
          )}
          <ThemeToggle />
          <NotificationBell />
          {/* Botão Manual Desktop — visível APENAS para Admin Master */}
          {isMasterAdmin && (
            <button
              type="button"
              onClick={() => setShowInAppManual(true)}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-quantum-bg/60 hover:bg-quantum-elevated border border-quantum-border text-xs font-semibold text-text-main transition-all cursor-pointer"
              title="Manual do Aluno"
            >
              <BookOpen className="w-3.5 h-3.5 text-gold-amber" />
              <span>Manual</span>
            </button>
          )}
          <button
            onClick={() => setForcePWAInstall(true)}
            className="p-1.5 sm:p-2 text-gold-amber bg-quantum-bg/60 hover:bg-quantum-elevated border border-quantum-border rounded-xl transition-all cursor-pointer"
            title="Instalar Aplicativo PWA"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Alerta de Tempo de Demonstração para Visitante */}
      {guestTimer.isGuest && (
        <div className="bg-gradient-to-r from-terracotta/20 via-gold-amber/20 to-gold-amber/20 border-b border-gold-amber/30 px-4 py-2 flex items-center justify-between text-xs text-text-main sticky top-[57px] z-30 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-amber animate-pulse shrink-0" />
            <span className="font-semibold text-gold-amber">Demonstração (Visitante):</span>
            <span className="font-mono text-text-main font-bold">
              {guestTimer.formattedTime} restantes
            </span>
          </div>
          <button
            type="button"
            onClick={guestTimer.triggerUpsell}
            className="px-3 py-1 rounded-lg bg-gold-amber text-black hover:bg-gold-amber/90 font-bold text-[11px] transition-all cursor-pointer shadow-sm whitespace-nowrap"
          >
            Garantir Acesso
          </button>
        </div>
      )}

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
          "fixed top-0 left-0 h-screen w-72 max-w-[85vw] bg-quantum-card border-r border-quantum-border z-50 flex flex-col p-6 overflow-y-auto transition-transform duration-300 ease-out shadow-2xl",
          impersonatedUser && "pt-14",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-quantum-border">
          <div className="flex items-center gap-2.5">
            <LotusLogo size="sm" />
            <div>
              <h3 className="text-xs font-display font-bold tracking-widest text-gold-amber uppercase">NAVEGAÇÃO</h3>
              <p className="text-[10px] text-text-muted">Egrégora Lotus</p>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1.5 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main border border-quantum-border transition-all cursor-pointer"
            title="Fechar Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card & Active Plan Badge */}
        <div className="mb-5 p-3.5 bg-quantum-bg/90 border border-quantum-border rounded-2xl space-y-3">
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Conectado como</p>
            <p className="font-bold text-sm text-text-main truncate" title={effectiveUser?.displayName || effectiveUser?.email || 'Aluno'}>
              {effectiveUser?.displayName || effectiveUser?.email || 'Aluno'}
            </p>
            <p className="text-[11px] text-text-muted font-mono truncate">{effectiveUser?.email}</p>
          </div>

          {/* Active Plan Badge */}
          <div className="flex items-center justify-between pt-2 border-t border-quantum-border">
            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-success-green/20 text-success-green border border-success-green/40">
              Plano: {currentPlan}
            </span>
          </div>

          {/* Action buttons: Central de Recursos & Invite Team */}
          <div className="grid grid-cols-1 gap-2 pt-1">
            
            {isMasterAdmin && (
              <button
                onClick={() => { setIsSidebarOpen(false); setShowTeamModal(true); }}
                className="py-1.5 px-2 bg-quantum-elevated hover:bg-overlay-soft text-[11px] font-bold rounded-xl border border-quantum-border text-text-main transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3 h-3 text-gold-amber" />
                Equipe ({currentTeamCount}/{teamLimit})
              </button>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5">
          {isMasterAdmin && (
            <div className="mb-3 p-3 bg-terracotta/15 border border-terracotta/30 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-terracotta flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-gold-amber" /> Acesso Master
                </span>
                <span className="text-[9px] bg-terracotta/20 text-terracotta border border-terracotta/40 px-2 py-0.5 rounded-full font-bold">
                  ACESSO MASTER / Admin
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NavLink
                  to="/app/admin?tab=covers"
                  onClick={() => setIsSidebarOpen(false)}
                  className="px-2.5 py-2 bg-terracotta/20 hover:bg-terracotta/30 text-terracotta text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all text-center border border-terracotta/30"
                >
                  <span>Subir Capas</span>
                </NavLink>
                <NavLink
                  to="/app/admin"
                  onClick={() => setIsSidebarOpen(false)}
                  className="px-2.5 py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all text-center border border-quantum-border"
                >
                  <span>Painel Geral</span>
                </NavLink>
              </div>
            </div>
          )}

          {/* Static Buttons (Boas-Vindas) */}
          <button
            type="button"
            onClick={() => {
              setIsSidebarOpen(false);
              window.dispatchEvent(new CustomEvent('open-onboarding-guide'));
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold text-gold-amber bg-gold-amber/15 hover:bg-gold-amber/25 border border-gold-amber/30 group cursor-pointer text-left mb-4 shadow-sm"
          >
            <div className="w-5 h-5 rounded-md overflow-hidden shrink-0 flex items-center justify-center bg-quantum-elevated border border-quantum-border">
              <img 
                src="https://i.ibb.co/qF2ttGtX/A-minimalist-line-art-illustration-of-a-golden-lotus-flower.jpg" 
                alt="Boas-Vindas" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                  const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <Sparkles className="w-3.5 h-3.5 text-gold-amber hidden shrink-0" />
            </div>
            <span className="truncate">Boas-Vindas & Módulos</span>
          </button>

          {isMasterAdmin && (
            <button
              type="button"
              onClick={() => {
                setIsSidebarOpen(false);
                setShowInAppManual(true);
              }}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-cyan-soft bg-cyan-soft/10 hover:bg-cyan-soft/20 border border-cyan-soft/30 group cursor-pointer text-left mb-4 shadow-sm transition-all"
            >
              <div className="w-5 h-5 rounded-md overflow-hidden shrink-0 flex items-center justify-center bg-quantum-elevated border border-quantum-border">
                <img 
                  src="https://i.ibb.co/PZnH1sBh/A-minimalist-line-art-illustration-of-an-open-alchemical-boo.jpg" 
                  alt="Manual do Aluno" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                    const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
              </div>
              <span className="truncate">Manual do Aluno (Admin)</span>
            </button>
          )}

          {navItems.map((item: any) => {
            const isGuestLocked = guestTimer.isGuest && item.path !== '/app' && item.path !== '/app/meditacao';
            const isLevelLocked = item.moduleRequired ? !isAdminEmail(userProfile?.email) && (userProfile?.unlockedModule || 1) < item.moduleRequired : false;
            const isLocked = isGuestLocked || isLevelLocked;

            const handleLockedItemClick = () => {
              if (guestTimer.isGuest) {
                setIsSidebarOpen(false);
                guestTimer.triggerUpsell();
                return;
              }
              if (item.path === '/app/identity') {
                alert('Complete o Módulo 2 para desbloquear o Mapeamento de Identidade.');
              } else if (item.moduleRequired) {
                alert(`Complete o Módulo ${item.moduleRequired - 1} para desbloquear este módulo.`);
              }
            };

            return isLocked ? (
              <button
                key={item.path}
                type="button"
                onClick={handleLockedItemClick}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-text-muted/40 bg-quantum-bg/40 hover:bg-quantum-bg/60 border border-quantum-border/50 cursor-pointer text-xs transition-colors group text-left"
                title={item.path === '/app/identity' ? 'Complete o Módulo 2 para desbloquear o Mapeamento de Identidade.' : `Módulo ${item.moduleRequired} bloqueado. Conclua o módulo anterior para acessar.`}
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-text-muted/40 group-hover:text-gold-amber transition-colors shrink-0" />
                  <span className="font-medium opacity-60 group-hover:opacity-90 transition-opacity truncate">{item.label}</span>
                </div>
                <Lock className="w-3.5 h-3.5 text-text-muted/30 group-hover:text-gold-amber transition-colors shrink-0" />
              </button>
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
                      ? "bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm" 
                      : "text-text-muted hover:text-text-main hover:bg-quantum-elevated"
                  )
                }
              >
                {(props) => {
                  const { isActive } = props;
                  return (
                    <>
                      {item.iconUrl ? (
                        <div className="w-11 h-11 rounded-xl bg-gold-amber/10 flex items-center justify-center shrink-0">
                          <img 
                            src={item.path === '/app/identity' ? 'https://res.cloudinary.com/omdvcma9/image/upload/v1790623745/deixe_o_fundo_da_imagem_igual_nao_podende_ter_os_fundos_CLar.jpg' : item.iconUrl} 
                            alt={item.path === '/app/modulo-horus' ? item.label : ''}
                            className={item.path === '/app/modulo-horus' ? 'w-9 h-9 rounded-lg object-cover' : 'w-9 h-9 object-contain'}
                            style={item.path === '/app/modulo-horus' ? undefined : { 
                              filter: 'brightness(1.3) contrast(1.15)',
                              mixBlendMode: item.label === 'Mapeamento de Identidade' ? 'multiply' : 'normal'
                            }}
                          />
                        </div>
                      ) : (
                        <item.icon className="w-5 h-5 shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions in Drawer */}
        <div className="mt-6 pt-4 border-t border-quantum-border flex flex-col gap-2">
          <button 
            onClick={() => { 
              setIsSidebarOpen(false); 
              window.dispatchEvent(new CustomEvent('open-panic-button')); 
            }}
            className="px-4 py-2.5 rounded-xl bg-danger-red/15 border border-danger-red/30 text-danger-red font-bold hover:bg-danger-red/25 transition-all text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <div className="w-5 h-5 rounded-md overflow-hidden shrink-0 flex items-center justify-center bg-quantum-elevated border border-quantum-border">
              <img 
                src="https://i.ibb.co/27KyHHwH/A-minimalist-line-art-illustration-of-a-golden-triangle-poin.jpg" 
                alt="Ponto Zero" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                  const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <Activity className="w-3.5 h-3.5 text-danger-red hidden shrink-0" />
            </div>
            <span>Ponto Zero (Pânico / S.O.S)</span>
          </button>
          
          <button 
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-text-muted hover:text-text-main hover:bg-quantum-elevated transition-all text-xs cursor-pointer border border-transparent hover:border-quantum-border"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair da Conta</span>
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal / Main View Container */}
      <main className="flex-1 w-full px-4 sm:px-6 md:px-8 pt-20 pb-8 z-10">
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
                className="absolute top-5 right-5 text-text-muted hover:text-text-main p-1.5 rounded-full bg-overlay-soft hover:bg-overlay-medium cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-terracotta/15 border border-terracotta/30 flex items-center justify-center text-terracotta">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-display font-bold text-text-main">Membros & Auxiliares</h3>
                  <p className="text-xs text-text-muted">Plano Atual: <strong className="text-gold-amber">{currentPlan}</strong> ({currentTeamCount}/{teamLimit} membros)</p>
                </div>
              </div>

              {/* Form to Invite */}
              <form onSubmit={handleInviteSubmit} className="my-6 p-4 bg-quantum-bg border border-quantum-border rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-text-main uppercase font-mono tracking-wider">Convidar Novo Auxiliar</h4>

                <div>
                  <label className="block text-[11px] text-text-muted mb-1">E-mail do Auxiliar *</label>
                  <input
                    type="email"
                    required
                    placeholder="auxiliar@exemplo.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full bg-quantum-card border border-quantum-border rounded-xl px-3 py-2 text-xs text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-gold-amber/50 font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">Nome (opcional)</label>
                    <input
                      type="text"
                      placeholder="Nome do membro"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      className="w-full bg-quantum-card border border-quantum-border rounded-xl px-3 py-2 text-xs text-text-main placeholder:text-text-muted/60 focus:outline-none focus:border-gold-amber/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-text-muted mb-1">Função</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as TeamMember['role'])}
                      className="w-full bg-quantum-card border border-quantum-border rounded-xl px-3 py-2 text-xs text-text-main focus:outline-none focus:border-gold-amber/50"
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
                      ? 'bg-success-green/10 border-success-green/30 text-success-green' 
                      : 'bg-danger-red/10 border-danger-red/30 text-danger-red'
                  }`}>
                    {inviteMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={inviting || currentTeamCount >= teamLimit}
                  className="w-full py-2.5 bg-gradient-to-r from-terracotta to-gold-amber hover:opacity-95 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  {inviting ? 'Enviando convite...' : 'Enviar Convite'}
                </button>

                {currentTeamCount >= teamLimit && (
                  <p className="text-[11px] text-gold-amber font-medium text-center pt-1">
                    ⚠️ Você atingiu o limite de auxiliares do seu plano ({teamLimit}). <button type="button" onClick={() => { setShowTeamModal(false); navigate('/'); }} className="underline font-bold cursor-pointer">Faça Upgrade para expandir</button>.
                  </p>
                )}
              </form>

              {/* List of current members */}
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                <p className="text-xs font-mono text-text-muted uppercase">Membros Cadastrados ({currentTeamCount})</p>
                {currentTeamCount === 0 ? (
                  <p className="text-xs text-text-muted/60 italic p-3 text-center">Nenhum membro auxiliar cadastrado ainda.</p>
                ) : (
                  userProfile?.teamMembers?.map((m) => (
                    <div key={m.id} className="p-3 bg-overlay-soft border border-quantum-border rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-text-main">{m.name}</p>
                        <p className="text-[11px] text-text-muted font-mono">{m.email}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-terracotta/20 text-terracotta px-2 py-0.5 rounded-full border border-terracotta/30 font-bold">
                          {m.role}
                        </span>
                        <button
                          onClick={() => removeTeamMember(m.id)}
                          className="p-1 hover:bg-danger-red/20 text-danger-red rounded-lg transition-colors cursor-pointer"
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
        data-floating-button
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá! Sou aluno da Egrégora Lotus e preciso de suporte técnico com a plataforma.')}`}
        target="_blank"
        rel="noopener noreferrer"
        title="Suporte WhatsApp"
        className="fixed bottom-20 left-4 md:bottom-6 md:left-6 z-50 w-11 h-11 bg-success-green hover:opacity-90 text-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all group"
      >
        <PhoneCall className="w-5 h-5 text-white group-hover:animate-pulse" />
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
              className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-xl w-full text-left relative cursor-default shadow-2xl"
            >
              <button
                onClick={() => setShowResourcesModal(false)}
                className="absolute top-5 right-5 text-text-muted hover:text-text-main p-2 rounded-full bg-overlay-soft hover:bg-overlay-medium cursor-pointer transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-terracotta/15 border border-terracotta/30 flex items-center justify-center text-gold-amber shrink-0">
                  <Download className="w-5 h-5 text-gold-amber" />
                </div>
                <div>
                  <h3 className="text-lg font-display font-bold text-text-main leading-tight">Central de Recursos & Downloads</h3>
                  <p className="text-xs text-text-muted mt-0.5">Manuais, guias e ferramentas de apoio da Egrégora Lotus</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Manual Card */}
                <div className="p-4 bg-overlay-soft border border-quantum-border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-terracotta/40 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-terracotta/10 border border-terracotta/20 flex items-center justify-center text-terracotta mt-0.5 shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">Manual do Aluno</h4>
                      <p className="text-xs text-text-muted mt-0.5">Guia oficial completo de navegação, módulos de sabedoria e rituais frequenciais.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setShowResourcesModal(false);
                        setShowInAppManual(true);
                      }}
                      className="px-3 py-2 bg-terracotta/20 hover:bg-terracotta/35 text-terracotta border border-terracotta/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Visualizar
                    </button>
                    <a
                      href="/manual-do-aluno.md"
                      download
                      className="p-2 bg-overlay-soft hover:bg-overlay-medium text-text-main rounded-xl border border-quantum-border transition-colors flex items-center justify-center cursor-pointer"
                      title="Baixar Markdown (.md)"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* PWA App Card */}
                <div className="p-4 bg-overlay-soft border border-quantum-border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold-amber/40 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gold-amber/10 border border-gold-amber/20 flex items-center justify-center text-gold-amber mt-0.5 shrink-0">
                      <Download className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">Aplicativo Oficial (PWA)</h4>
                      <p className="text-xs text-text-muted mt-0.5">Instale a plataforma diretamente em sua tela de início sem ocupar espaço de armazenamento.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowResourcesModal(false);
                      setForcePWAInstall(true);
                    }}
                    className="px-4 py-2 bg-gold-amber/20 hover:bg-gold-amber/30 text-gold-amber border border-gold-amber/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
                  >
                    Instalar
                  </button>
                </div>

                {/* Presentation PDF Card */}
                <div className="p-4 bg-overlay-soft border border-quantum-border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-gold-amber/40 transition-all duration-300">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gold-amber/10 border border-gold-amber/20 flex items-center justify-center text-gold-amber mt-0.5 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-text-main">Plano Matriz & Apresentação</h4>
                      <p className="text-xs text-text-muted mt-0.5">Conheça os bônus, entregáveis e o mapa de transição frequencial completo.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowResourcesModal(false);
                      navigate('/landing');
                    }}
                    className="px-4 py-2 bg-gold-amber/15 hover:bg-gold-amber/25 text-gold-amber border border-gold-amber/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 active:scale-95"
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
            className="fixed inset-0 z-50 bg-quantum-bg flex flex-col overflow-hidden text-text-main"
          >
            {/* Header */}
            <div className="bg-quantum-card/90 backdrop-blur-md border-b border-quantum-border px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowInAppManual(false);
                    setShowResourcesModal(true);
                  }}
                  className="p-2 hover:bg-overlay-soft text-text-muted hover:text-text-main rounded-xl border border-quantum-border transition-colors cursor-pointer flex items-center justify-center"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-base md:text-lg font-display font-bold text-text-main flex items-center gap-2">
                    <span className="text-terracotta">🪷</span> Manual do Aluno — Guia de Uso Oficial
                  </h2>
                  <p className="text-[11px] md:text-xs text-text-muted">Manual interativo completo para navegação e rituais quânticos</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/manual-do-aluno.md"
                  download
                  className="px-3 py-1.5 bg-overlay-soft hover:bg-overlay-medium text-text-main rounded-xl border border-quantum-border transition-colors text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Baixar MD</span>
                </a>
                <button
                  onClick={() => setShowInAppManual(false)}
                  className="p-2 hover:bg-overlay-soft text-text-muted hover:text-text-main rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content layout with sidebar navigation */}
            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar Index */}
              <aside className="hidden md:block w-72 border-r border-quantum-border bg-quantum-elevated/60 p-6 overflow-y-auto shrink-0">
                <h3 className="text-[10px] font-bold text-text-muted uppercase tracking-wider font-mono mb-4">Mapeamento do Manual</h3>
                <nav className="space-y-1">
                  {MANUAL_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      onClick={() => setActiveManualSection(sec.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-left text-xs font-semibold group border border-transparent cursor-pointer",
                        activeManualSection === sec.id
                          ? "bg-terracotta/20 text-terracotta border-terracotta/30 shadow-sm font-bold"
                          : "text-text-muted hover:text-text-main hover:bg-overlay-soft"
                      )}
                    >
                      <span className="text-base group-hover:scale-110 transition-transform">{sec.icon}</span>
                      <span className="truncate">{sec.title}</span>
                    </button>
                  ))}
                </nav>
              </aside>

              {/* Central Reading Area */}
              <div className="flex-1 flex flex-col overflow-y-auto bg-quantum-bg">
                <div className="p-6 md:p-10 max-w-3xl w-full mx-auto space-y-6">
                  {/* Mobile Navigation Selector */}
                  <div className="md:hidden">
                    <label className="block text-[10px] text-text-muted mb-1.5 uppercase font-mono tracking-wider">Ir para Seção:</label>
                    <select
                      value={activeManualSection}
                      onChange={(e) => setActiveManualSection(e.target.value)}
                      className="w-full bg-quantum-card border border-quantum-border rounded-xl px-4 py-3 text-xs text-text-main focus:outline-none focus:border-terracotta/50 font-semibold"
                    >
                      {MANUAL_SECTIONS.map((sec) => (
                        <option key={sec.id} value={sec.id}>
                          {sec.icon} {sec.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Active Section Header */}
                  <div className="flex items-center gap-3 pb-4 border-b border-quantum-border">
                    <span className="text-3xl">{MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.icon}</span>
                    <h3 className="text-lg md:text-xl font-display font-bold text-text-main">
                      {MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.title}
                    </h3>
                  </div>

                  {/* Active Section Content */}
                  <div className="text-sm text-text-muted leading-relaxed space-y-4">
                    {MANUAL_SECTIONS.find(s => s.id === activeManualSection)?.content}
                  </div>

                  {/* Bottom Navigation */}
                  <div className="pt-8 border-t border-quantum-border flex items-center justify-between gap-4 text-xs font-semibold">
                    {(() => {
                      const currentIndex = MANUAL_SECTIONS.findIndex(s => s.id === activeManualSection);
                      const prevSec = MANUAL_SECTIONS[currentIndex - 1];
                      const nextSec = MANUAL_SECTIONS[currentIndex + 1];

                      return (
                        <>
                          {prevSec ? (
                            <button
                              onClick={() => setActiveManualSection(prevSec.id)}
                              className="px-4 py-2.5 bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-sm"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                              Anterior
                            </button>
                          ) : <div />}

                          {nextSec ? (
                            <button
                              onClick={() => setActiveManualSection(nextSec.id)}
                              className="px-4 py-2.5 bg-terracotta text-white rounded-xl transition-all hover:opacity-90 cursor-pointer flex items-center gap-1.5 active:scale-95 ml-auto shadow-sm"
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

      {/* Modal de Upsell / Fim de Teste para Visitantes */}
      <GuestUpsellModal 
        isOpen={guestTimer.isModalOpen} 
        onClose={guestTimer.closeModal} 
        isExpired={guestTimer.isExpired} 
      />
    </div>
  );
}

const MANUAL_SECTIONS = [
  {
    id: "introducao",
    title: "1. Introdução à Egrégora Lotus",
    icon: "🔮",
    content: (
      <div className="space-y-4">
        <p className="leading-relaxed text-text-main">
          A <strong className="text-text-main">Egrégora Lotus</strong> não é apenas um gerenciador de hábitos ou uma plataforma de cursos convencionais. Trata-se de um <strong className="text-gold-amber">ambiente fechado de reprogramação neuro-vibracional</strong>, projetado matematicamente sob os princípios de alinhamento entre <strong>Pensamento (P), Sentimento (S) e Comportamento (C)</strong>.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🌟</span> Propósito do Ecossistema
        </h4>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-2 pl-2">
          <li><strong className="text-text-main">Coerência Quântica:</strong> Conectar as intenções mentais com as reações fisiológicas corporais, acelerando a transição de frequência da <em>Persona A</em> para a <em>Persona B</em>.</li>
          <li><strong className="text-text-main">Consistência Semanal:</strong> Monitorar as microações que constroem a plasticidade neurológica ao longo de cada ciclo de sete dias.</li>
        </ul>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🔑</span> Primeiro Acesso
        </h4>
        <ol className="list-decimal list-inside text-xs text-text-muted space-y-2 pl-2">
          <li>Acesse o endereço web oficial fornecido pela instituição.</li>
          <li>Na página inicial, clique em <strong className="text-text-main">Acessar Portal</strong> ou <strong className="text-text-main">Entrar</strong>.</li>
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
        <p className="leading-relaxed text-text-main">
          A face pública da <strong className="text-text-main">Egrégora Lotus</strong> foi estruturada como um convite estético e filosófico para novos visitantes, combinando elegância visual, de alta performance e minimalismo refinado.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">💎</span> O Plano Matriz e Entregáveis
        </h4>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-2 pl-2">
          <li><strong className="text-text-main">Mapeamento Arquetípico:</strong> Módulos de aprendizado dedicados a identificar crenças raiz e o "Teste do Eco".</li>
          <li><strong className="text-text-main">Roda da Vida Conectada:</strong> Diagnóstico dinâmico com persistência de dados em nuvem.</li>
          <li><strong className="text-text-main">Ferramenta Ponto Zero:</strong> Prática de coerência cardíaca em tempo real.</li>
        </ul>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">💬</span> Suporte Via WhatsApp (Público)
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
        <p className="leading-relaxed text-text-main">
          Toda vez que você inicia uma nova sessão na plataforma, ela bloqueia estímulos visuais externos por alguns segundos para criar um <strong className="text-text-main">Ritual de Ancoragem</strong> de altíssima coerência frequencial.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🧘‍♀️</span> A Animação da Flor de Lótus
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          A interface renderiza uma animação de pulsação baseada na Geometria Sagrada da Flor de Lótus. Ela expande e contrai em um ritmo de respiração de 4 segundos, preparando o estado fisiológico do aluno.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🔮</span> Frases de Sintonização Ativas
        </h4>
        <p className="text-xs text-text-muted leading-relaxed mb-3">
          Enquanto os dados são carregados do Firestore, o sistema exibe sequencialmente mantras calibradores de foco:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {["Sintonizando campo...", "Calculando matriz de coerência...", "Alinhando frequência...", "Mapeando Identidades...", "Calculando Coerência P+C+S...", "Acessando Portal Quântico..."].map((phrase, i) => (
            <div key={i} className="bg-overlay-soft border border-quantum-border rounded-xl p-2.5 text-xs text-gold-amber font-mono text-center">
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
        <p className="leading-relaxed text-text-main">
          Ao cruzar o portal, o aluno é recebido por uma interface de alta densidade informativa, projetada sob uma estética com detalhes refinados em ciano neon, dourado nobre e roxo violeta.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🔔</span> O Sininho de Notificações (Gaveta Lateral)
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          Localizado no cabeçalho superior, ele exibe um contador flutuante vermelho pulsante quando há avisos novos e abre uma <strong>Gaveta Deslizante (Drawer)</strong> elegante com níveis de relevância:
        </p>
        <ul className="list-disc list-inside text-xs text-text-muted space-y-1.5 pl-2">
          <li>🔴 <strong className="text-danger-red">Urgente:</strong> Alertas vermelhos piscantes.</li>
          <li>🟡 <strong className="text-gold-amber">Importante:</strong> Avisos dourados de destaque.</li>
          <li>🔵 <strong className="text-gold-amber">Normal:</strong> Comunicados gerais do campo.</li>
        </ul>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">💬</span> Suporte via WhatsApp (Interno para Alunos)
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
        <p className="leading-relaxed text-text-main">
          A <strong className="text-text-main">Roda da Vida</strong> é um instrumento matemático de diagnóstico contínuo estruturado em <strong className="text-gold-amber">8 Dimensões Fundamentais da Existência</strong>.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">📊</span> Sliders de Autoavaliação Dinâmica
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          O aluno ajusta o seu nível de satisfação em cada área de 1 a 10. O gráfico radar se deforma instantaneamente em tempo real usando coordenadas cartesianas geradas dinamicamente.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🎯</span> A Área Pivô
        </h4>
        <p className="text-xs text-text-muted leading-relaxed">
          A plataforma calcula de forma automatizada qual das 8 áreas possui a menor pontuação. Essa é classificada como a sua <strong className="text-gold-amber">Área Pivô</strong> — a dimensão que, se alavancada, trará o maior impacto de arrasto positivo para todas as outras.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">💾</span> Microação de Identidade Semanal (Persistência Firestore)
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
        <p className="leading-relaxed text-text-main">
          A neuroplasticidade exige conceitos claros e pílulas de conhecimento práticas. O ecossistema organiza as aulas em tópicos objetivos, com duração sugerida de <strong className="text-text-main">5 a 7 minutos</strong>.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">📺</span> VideoModal (Reprodutor Integrado)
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
        <p className="leading-relaxed text-text-main">
          Caso o aluno entre em uma crise de estresse, ansiedade ou sinta a reativação intensa da <em>Persona A</em>, o botão vermelho <strong className="text-danger-red">"Ponto Zero"</strong> está estrategicamente posicionado no painel para ancoragem biológica imediata.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">🫁</span> O Protocolo de Respiração Quadrada (4-4-4-4)
        </h4>
        <div className="bg-overlay-soft border border-quantum-border rounded-2xl p-4 text-xs text-text-muted space-y-2">
          <p><strong className="text-text-main">1. Inspirar:</strong> Encher os pulmões de forma consciente por 4 segundos.</p>
          <p><strong className="text-text-main">2. Reter Cheio:</strong> Manter o ar retido nos pulmões por 4 segundos.</p>
          <p><strong className="text-text-main">3. Expirar:</strong> Liberar o ar suavemente por 4 segundos.</p>
          <p><strong className="text-text-main">4. Reter Vazio:</strong> Aguardar por 4 segundos com os pulmões vazios.</p>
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
        <p className="leading-relaxed text-text-main">
          Os administradores master e facilitadores credenciados possuem acesso a uma central de controle de alta fidelidade e privilégios de impersonação de alunos.
        </p>
        <h4 className="text-sm font-semibold text-text-main mt-4 mb-2 flex items-center gap-1.5">
          <span className="text-terracotta">📢</span> Envio de Avisos em Massa (Push Broadcast)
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
        <p className="leading-relaxed text-text-main">
          O aplicativo utiliza tecnologia PWA, rodando offline, de forma rápida e segura, podendo ser adicionado à sua tela de início em qualquer sistema operacional.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-overlay-soft border border-quantum-border rounded-2xl">
            <h5 className="text-xs font-bold text-text-main mb-2 flex items-center gap-1.5">
              <span>🤖</span> Android (Chrome / Edge)
            </h5>
            <ol className="list-decimal list-inside text-[11px] text-text-muted space-y-1 pl-1">
              <li>Clique no botão de menu do navegador.</li>
              <li>Selecione "Adicionar à Tela inicial" ou "Instalar".</li>
              <li>Confirme no prompt.</li>
            </ol>
          </div>
          <div className="p-4 bg-overlay-soft border border-quantum-border rounded-2xl">
            <h5 className="text-xs font-bold text-text-main mb-2 flex items-center gap-1.5">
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
