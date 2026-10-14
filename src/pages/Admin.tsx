import React, { useEffect, useState } from 'react';
import { db, auth } from '../lib/firebase';
import { setDoc, arrayUnion, arrayRemove, collection, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAppContext } from '../context/AppContext';
import { UserPlan, UserStatus, UserProfileData, AppState } from '../types';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Search, Edit, Edit2, Eye, ShieldAlert, CheckCircle2, Ban, Copy, Users, UserCheck, FileText, BarChart3, Sparkles, X, Calendar, TrendingUp, Zap, Brain, Activity, Check, Share2, Clock, AlertTriangle, MessageCircle, Megaphone, Image as ImageIcon, Headphones } from 'lucide-react';
import { calculateInactivityMetrics } from '../lib/quantumDecay';
import { PersonaTransitionChart } from '../components/PersonaTransitionChart';
import { NotificationBroadcast } from '../components/NotificationBroadcast';
import { CoverManager } from '../components/CoverManager';
import { MeditationCoverManager } from '../components/MeditationCoverManager';
import BackButton from '../components/BackButton';

const MASTER_ADMIN_EMAILS = [
  'gustavomacedo.consultor@gmail.com',
  'nataliacontilo@gmail.com'
];

const isUserAdmin = (user: any) => {
  if (!user) return false;
  const email = (user.email || '').toLowerCase().trim();
  if (MASTER_ADMIN_EMAILS.includes(email)) return true;
  return user.role === 'admin' || user.isAdmin === true;
};

export default function Admin() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters & Search
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'users' | 'broadcast' | 'inactivity' | 'covers' | 'meditation-covers' | 'meditation_covers'>(
    (initialTab === 'meditation-covers' || initialTab === 'meditation_covers') ? 'meditation-covers' : initialTab === 'covers' ? 'covers' : initialTab === 'broadcast' ? 'broadcast' : initialTab === 'inactivity' ? 'inactivity' : 'users'
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'meditation-covers' || tabParam === 'meditation_covers') {
      setActiveTab('meditation-covers');
    } else if (tabParam === 'covers' || tabParam === 'broadcast' || tabParam === 'inactivity' || tabParam === 'users') {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Ativo' | 'Bloqueado' | 'Pendente'>('Todos');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Edit Modal State
  const [editingUser, setEditingUser] = useState<UserProfileData | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPlan, setEditPlan] = useState<UserPlan>('Plano Básico');
  const [editStatus, setEditStatus] = useState<UserStatus>('Ativo');
  const [savingEdit, setSavingEdit] = useState(false);

  // Report Modal State
  const [reportUser, setReportUser] = useState<{ profile: any; data: AppState | null; loading: boolean } | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedReminder, setCopiedReminder] = useState(false);

  const { setImpersonatedUser } = useAppContext();
  const navigate = useNavigate();

  // Open Report Modal
  const handleOpenReport = async (userItem: any) => {
    setReportUser({ profile: userItem, data: null, loading: true });
    try {
      const targetUid = userItem.id || userItem.uid;
      const docRef = doc(db, 'user_data', targetUid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setReportUser({ profile: userItem, data: docSnap.data() as AppState, loading: false });
      } else {
        setReportUser({ profile: userItem, data: null, loading: false });
      }
    } catch (err) {
      console.error("Erro ao carregar relatório do aluno:", err);
      setReportUser({ profile: userItem, data: null, loading: false });
    }
  };

  // Copy Polite Reminder for Inactive Student
  const handleCopyPoliteReminder = (daysInactive: number, decayPercent: number) => {
    if (!reportUser || !reportUser.profile) return;
    const p = reportUser.profile;

    const message = `✨ *Lembrete Frequencial - Egrégora Lotus*

Olá, *${p.displayName}*! Tudo bem? 🌟

Passando para te lembrar com carinho da sua jornada de transformação. Notamos que você está há *${daysInactive} dias* sem registrar suas frequências e seu Salto Quântico teve uma leve retração (-${decayPercent}% de Coerência).

Lembre-se de que a constância é a chave para cristalizar sua Persona B e não perder as oportunidades do seu novo campo quântico hoje.

Acesse o aplicativo agora para reancorar seu alinhamento:
https://ais-pre-x24ttrg5vvk3mva56djkj2-212588819787.us-east1.run.app

Um abraço vibracional da equipe Egrégora Lotus!⚡`;

    navigator.clipboard.writeText(message);
    setCopiedReminder(true);
    setTimeout(() => setCopiedReminder(false), 3000);
  };

  // Copy Formatted Summary for WhatsApp / Mentor Review
  const handleCopyReportText = () => {
    if (!reportUser || !reportUser.profile) return;
    const p = reportUser.profile;
    const d = reportUser.data;

    const checkIns = d?.checkIns || [];
    const totalCheckIns = checkIns.length;
    const avgCoherence = totalCheckIns > 0
      ? Math.round(checkIns.reduce((acc, c) => acc + c.coherence, 0) / totalCheckIns)
      : p.avgCoherence || 0;
    
    const lastCheckIn = checkIns.length > 0 ? checkIns[checkIns.length - 1].date : null;
    const inactivity = calculateInactivityMetrics(lastCheckIn || p.lastLoginAt, avgCoherence);

    const echoTestPattern = d?.latestEchoTest?.egoResistancePattern || 'Padrão não mapeado';
    const counterCommand = d?.latestEchoTest?.counterAttackCommand || 'Comando não configurado';
    const syncsCount = (d?.timeline || []).filter(t => t.type === 'synchronicity').length;
    const rewritesCount = (d?.timeline || []).filter(t => t.type === 'past').length;

    const text = `📊 *RELATÓRIO MENSAL DE TRANSFORMAÇÃO QUÂNTICA*
👤 *Aluno:* ${p.displayName} (${p.email})
📱 *Contato:* ${p.phone || 'Não informado'}
⭐ *Plano Ativo:* ${p.plan || 'Básico'}
Status: ${p.status || 'Ativo'}

📈 *INDICADORES DO MÊS:*
• Coerência Quântica Média: ${avgCoherence}% ${inactivity.hasInactivityAlert ? `(Ajustado por Inatividade: ${inactivity.effectiveCoherence}%)` : ''}
• Total de Check-ins Frequenciais: ${totalCheckIns}
• Status Frequencial: ${inactivity.hasInactivityAlert ? `⚠️ Inativo há ${inactivity.daysInactive} dias (-${inactivity.decayPercent}%)` : '⚡ Em dia / Ativo'}
• Sincronicidades Mapeadas: ${syncsCount}
• Ressignificações de Passado: ${rewritesCount}

🧠 *DIAGNÓSTICO DA CRENÇA LIMITANTE (TESTE DO ECO):*
• Padrão de Autossabotagem: ${echoTestPattern}
• Comando de Contra-Ataque: ${counterCommand}

✨ *NARRATIVA DA PERSONA DESEJADA (PERSONA B):*
${d?.personaB?.narrative ? `"${d.personaB.narrative}"` : 'Pendente de mapeamento'}

---
Egrégora Lotus - Gestão Frequencial`;

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 3000);
  };

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const checkAdminAndSubscribe = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setError("Você precisa estar autenticado como administrador para visualizar esta página.");
        setLoading(false);
        return;
      }

      try {
        const email = (currentUser.email || '').toLowerCase().trim();
        const isMaster = MASTER_ADMIN_EMAILS.includes(email);
        const tokenResult = await currentUser.getIdTokenResult(true);
        const hasAdminClaim = isMaster || tokenResult.claims.admin === true;
        if (!hasAdminClaim) {
          setError(`Acesso restrito ao Administrador Master. Logado como: ${currentUser.email || 'Visitante/Anônimo'}`);
          setLoading(false);
          return;
        }

        // Real-time snapshot listener on 'users' collection
        unsubscribe = onSnapshot(
          collection(db, 'users'),
          (querySnapshot) => {
            const fetchedUsers: any[] = [];
            querySnapshot.forEach((docSnap) => {
              const data = docSnap.data();
              fetchedUsers.push({
                id: docSnap.id,
                uid: docSnap.id,
                displayName: data.displayName || 'Sem nome',
                email: data.email || 'sem-email@campoquantico.internal',
                phone: data.phone || '',
                plan: data.plan || (isUserAdmin(data) ? 'Plano Avançado' : 'Plano Básico'),
                status: isUserAdmin(data) ? 'Ativo' : (data.status || 'Ativo'),
                teamMembers: data.teamMembers || [],
                isAnonymous: data.isAnonymous || false,
                lastLoginAt: data.lastLoginAt,
                createdAt: data.createdAt,
                totalCheckIns: data.totalCheckIns || 0,
                avgCoherence: data.avgCoherence || 0,
                hasIdentity: data.hasIdentity || false,
                role: data.role,
                isAdmin: data.isAdmin,
              });
            });

            // Client-side sorting: Master Admin first, then by lastLoginAt
            fetchedUsers.sort((a, b) => {
              const aAdmin = isUserAdmin(a);
              const bAdmin = isUserAdmin(b);
              if (aAdmin && !bAdmin) return -1;
              if (!aAdmin && bAdmin) return 1;

              const getMs = (val: any) => {
                if (!val) return 0;
                if (typeof val.toDate === 'function') {
                  try { return val.toDate().getTime(); } catch (_) { return 0; }
                }
                if (val.seconds) return val.seconds * 1000;
                if (typeof val === 'number') return val;
                if (typeof val === 'string') return new Date(val).getTime();
                return 0;
              };
              return getMs(b.lastLoginAt) - getMs(a.lastLoginAt);
            });

            setUsers(fetchedUsers);
            setLoading(false);
            setError(null);
          },
          (err) => {
            console.error("Erro ao escutar usuários:", err);
            setError(`Erro ao carregar usuários em tempo real: ${err.message}`);
            setLoading(false);
          }
        );
      } catch (err: any) {
        console.error("Erro ao verificar claims do usuário:", err);
        setError("Erro ao verificar suas permissões administrativas.");
        setLoading(false);
      }
    };

    checkAdminAndSubscribe();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const formatLastLogin = (val: any) => {
    if (!val) return 'Primeiro acesso pendente';
    try {
      let date: Date;
      if (typeof val.toDate === 'function') {
        date = val.toDate();
      } else if (val.seconds) {
        date = new Date(val.seconds * 1000);
      } else {
        date = new Date(val);
      }
      if (isNaN(date.getTime())) return 'Primeiro acesso pendente';
      return format(date, "dd/MM/yy 'às' HH:mm", { locale: ptBR });
    } catch (_) {
      return 'Primeiro acesso pendente';
    }
  };

  // Update Plan directly in Firestore
  const handleUpdatePlan = async (userId: string, newPlan: UserPlan) => {
    try {
      await updateDoc(doc(db, 'users', userId), { plan: newPlan });
    } catch (err: any) {
      alert(`Erro ao atualizar plano: ${err.message}`);
    }
  };

  // Toggle or Change Status in Firestore
  const handleUpdateStatus = async (userItem: any, newStatus: UserStatus) => {
    if (isUserAdmin(userItem) && newStatus === 'Bloqueado') {
      alert("IMUNIDADE ATIVA: O Administrador Master não pode ser bloqueado!");
      return;
    }
    try {
      await updateDoc(doc(db, 'users', userItem.id), { status: newStatus });
    } catch (err: any) {
      alert(`Erro ao atualizar status: ${err.message}`);
    }
  };

  // Start Personification (Impersonation Mode)
  const handlePersonify = (userItem: any) => {
    const impersonatedProfile: UserProfileData = {
      uid: userItem.id,
      email: userItem.email,
      displayName: userItem.displayName,
      phone: userItem.phone,
      plan: userItem.plan,
      status: userItem.status,
      teamMembers: userItem.teamMembers || [],
    };
    setImpersonatedUser(impersonatedProfile);
    navigate('/app');
  };

  // Open Edit User Modal
  const handleOpenEdit = (userItem: any) => {
    setEditingUser(userItem);
    setEditName(userItem.displayName || '');
    setEditEmail(userItem.email || '');
    setEditPhone(userItem.phone || '');
    setEditPlan(userItem.plan || 'Plano Básico');
    setEditStatus(userItem.status || 'Ativo');
  };

  // Save Edit User
  const handleSaveEdit = async () => {
    if (!editingUser) return;
    setSavingEdit(true);
    try {
      // Rule check: Master admin status cannot be blocked
      const isMaster = isUserAdmin(editingUser);
      const finalStatus = isMaster ? 'Ativo' : editStatus;

      await updateDoc(doc(db, 'users', editingUser.uid), {
        displayName: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
        plan: editPlan,
        status: finalStatus,
      });

      setEditingUser(null);
    } catch (err: any) {
      alert(`Erro ao salvar dados do usuário: ${err.message}`);
    } finally {
      setSavingEdit(false);
    }
  };

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      (u.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone || '').includes(searchTerm);

    const matchesStatus = statusFilter === 'Todos' || u.status === statusFilter;

    let matchesDate = true;
    if (dateFrom || dateTo) {
      const getMs = (val: any) => {
        if (!val) return 0;
        if (typeof val.toDate === 'function') {
          try { return val.toDate().getTime(); } catch (_) { return 0; }
        }
        if (val.seconds) return val.seconds * 1000;
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
          const t = new Date(val).getTime();
          return isNaN(t) ? 0 : t;
        }
        return 0;
      };

      const userCreatedMs = getMs(u.createdAt) || getMs(u.lastLoginAt);

      if (dateFrom) {
        const fromMs = new Date(`${dateFrom}T00:00:00`).getTime();
        if (userCreatedMs < fromMs) {
          matchesDate = false;
        }
      }
      if (dateTo) {
        const toMs = new Date(`${dateTo}T23:59:59.999`).getTime();
        if (userCreatedMs > toMs) {
          matchesDate = false;
        }
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const activeCount = users.filter(u => u.status === 'Ativo').length;
  const blockedCount = users.filter(u => u.status === 'Bloqueado').length;
  const pendingCount = users.filter(u => u.status === 'Pendente').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto px-4 pb-12">
      <BackButton
        onBack={() => {
          if (activeTab !== 'users') {
            setActiveTab('users');
          } else {
            navigate('/app');
          }
        }}
        label={activeTab !== 'users' ? 'Voltar para Gestão de Alunos' : 'Voltar ao Painel'}
      />
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-quantum-border pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-text-main">Painel de Gestão Administrativa</h1>
            <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              👑 Admin Master
            </span>
          </div>
          <p className="text-text-muted mt-1 text-sm">Controle completo de assinaturas, planos, limitações e personificação de usuários.</p>
        </div>

        <button
          onClick={() => {
            const emails = users.map(u => u.email).filter(e => e && !e.includes('campoquantico.internal')).join('\n');
            navigator.clipboard.writeText(emails);
            alert('Emails dos usuários copiados para a área de transferência!');
          }}
          className="self-start md:self-auto flex items-center gap-2 bg-gradient-to-r from-terracotta/30 to-gold-amber/30 hover:from-terracotta/40 hover:to-gold-amber/40 border border-gold-amber/40 text-gold-amber text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-gold-amber/10"
        >
          <Copy className="w-4 h-4" />
          Copiar E-mails ({users.length})
        </button>
      </header>

      {error && (
        <div className="p-4 bg-danger-red/10 border border-danger-red/20 rounded-2xl text-sm text-danger-red flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-danger-red shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Admin Menu Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-quantum-border pb-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'users'
              ? 'bg-gradient-to-r from-terracotta to-gold-amber text-white shadow-lg shadow-terracotta/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Gestão de Alunos & Assinaturas ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('broadcast')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'broadcast'
              ? 'bg-gradient-to-r from-terracotta to-gold-amber text-white shadow-lg shadow-terracotta/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <Megaphone className="w-4 h-4 text-gold-amber" />
          <span>Enviar Avisos aos Alunos (Push)</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('inactivity');
            setSearchParams({ tab: 'inactivity' });
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'inactivity'
              ? 'bg-gradient-to-r from-amber-600 to-red-600 text-white shadow-lg shadow-amber-600/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-gold-amber" />
          <span>Inatividade & Lembretes ({users.filter(u => calculateInactivityMetrics(u.lastLoginAt || u.lastActivityDate, u.avgCoherence || 0).hasInactivityAlert).length})</span>
        </button>

        <Link
          to="/app/admin-dados"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neon-cyan/10 hover:bg-neon-cyan/20 border border-neon-cyan/30 text-neon-cyan text-xs font-bold transition-all"
        >
          <BarChart3 className="w-4 h-4" />
          <span>Painel de Dados</span>
        </Link>

        <button
          onClick={() => {
            setActiveTab('covers');
            setSearchParams({ tab: 'covers' });
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'covers'
              ? 'bg-gradient-to-r from-terracotta to-gold-amber text-white shadow-lg shadow-terracotta/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-gold-amber" />
          <span>Upload de Capas dos Vídeos 📸</span>
        </button>
        
        <button
          onClick={() => {
            setActiveTab('meditation-covers');
            setSearchParams({ tab: 'meditation-covers' });
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'meditation-covers' || activeTab === 'meditation_covers'
              ? 'bg-gradient-to-r from-terracotta to-gold-amber text-white shadow-lg shadow-terracotta/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <Headphones className="w-4 h-4 text-gold-amber" />
          <span>Capas das Meditações 🧘</span>
        </button>
      </div>

      {/* Tab 4: Gestão de Capas dos Vídeos */}
      {activeTab === 'covers' && (
        <div className="space-y-6">
          <CoverManager />
        </div>
      )}
      
      {/* Tab Meditação: Gestão de Capas das Meditações */}
      {(activeTab === 'meditation-covers' || activeTab === 'meditation_covers') && (
        <div className="space-y-6">
          <MeditationCoverManager />
        </div>
      )}

      {activeTab === 'broadcast' && (
        <div className="space-y-6">
          <NotificationBroadcast />
        </div>
      )}

      {/* Tab 3: Inatividade & Lembretes Rápidos */}
      {activeTab === 'inactivity' && (
        <div className="space-y-6">
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-display font-bold text-text-main">Alunos com Alerta de Inatividade</h2>
                <p className="text-xs text-text-muted">Alunos com mais de 2 dias sem acesso sofrem declínio gradual de coerência no Salto Quântico.</p>
              </div>
            </div>

            {(() => {
              const inactiveUsers = users.filter(u => calculateInactivityMetrics(u.lastLoginAt || u.lastActivityDate, u.avgCoherence || 0).hasInactivityAlert);

              if (inactiveUsers.length === 0) {
                return (
                  <div className="p-8 text-center bg-overlay-soft rounded-2xl border border-quantum-border space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-success-green mx-auto" />
                    <p className="text-sm font-bold text-text-main">Nenhum aluno inativo no momento!</p>
                    <p className="text-xs text-text-muted">Todos os alunos estão ativos e mantendo a constância do campo frequencial.</p>
                  </div>
                );
              }

              return (
                <div className="space-y-3">
                  {inactiveUsers.map((u) => {
                    const inact = calculateInactivityMetrics(u.lastLoginAt || u.lastActivityDate, u.avgCoherence || 0);
                    return (
                      <div key={u.id} className="bg-quantum-elevated border border-amber-500/30 p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-text-main text-sm">{u.displayName}</span>
                            <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-bold">
                              {inact.daysInactive} dias sem acesso
                            </span>
                            <span className="text-[10px] font-mono bg-danger-red/20 text-danger-red border border-danger-red/40 px-2 py-0.5 rounded font-bold">
                              Perda: -{inact.decayPercent}%
                            </span>
                          </div>
                          <p className="text-xs text-text-muted font-mono mt-0.5">{u.email} {u.phone ? `• ${u.phone}` : ''}</p>
                          <p className="text-xs text-amber-400/90 mt-1">
                            Coerência original: <strong>{u.avgCoherence || 0}%</strong> ➔ Coerência após declínio: <strong className="text-gold-amber">{inact.effectiveCoherence}%</strong>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleOpenReport(u)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gold-amber/15 hover:bg-gold-amber/25 border border-gold-amber/30 text-gold-amber text-xs font-bold transition-all cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Ver Relatório</span>
                          </button>

                          <button
                            onClick={() => {
                              const message = `✨ *Lembrete Frequencial - Egrégora Lotus*\n\nOlá, *${u.displayName}*! Tudo bem? 🌟\n\nPassando para te lembrar da sua jornada de transformação. Notamos que você está há *${inact.daysInactive} dias* sem registrar suas frequências e seu Salto Quântico teve uma retração de -${inact.decayPercent}%.\n\nAcesse o aplicativo para reancorar sua Persona B hoje:\nhttps://ais-pre-x24ttrg5vvk3mva56djkj2-212588819787.us-east1.run.app\n\nUm abraço vibracional!⚡`;
                              navigator.clipboard.writeText(message);
                              alert(`Mensagem copiada para o WhatsApp de ${u.displayName}!`);
                            }}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-success-green/20 hover:bg-success-green/30 border border-success-green/40 text-success-green text-xs font-bold transition-all cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Copiar WhatsApp</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Tab 1: Gestão de Alunos & Assinaturas */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Total de Usuários</p>
                <p className="text-2xl font-bold font-display text-text-main mt-0.5">{users.length}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-terracotta/20 border border-terracotta/30 flex items-center justify-center text-terracotta">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Assinaturas Ativas</p>
                <p className="text-2xl font-bold font-display text-success-green mt-0.5">{activeCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-success-green/20 border border-success-green/30 flex items-center justify-center text-success-green">
                <UserCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Bloqueados</p>
                <p className="text-2xl font-bold font-display text-danger-red mt-0.5">{blockedCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-danger-red/20 border border-danger-red/30 flex items-center justify-center text-danger-red">
                <Ban className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-xs text-text-muted font-medium">Pendentes</p>
                <p className="text-2xl font-bold font-display text-gold-amber mt-0.5">{pendingCount}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gold-amber/20 border border-gold-amber/30 flex items-center justify-center text-gold-amber">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
            <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto flex-1 items-stretch md:items-center">
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por nome, email ou telefone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl pl-10 pr-4 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 placeholder-text-muted"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 bg-quantum-bg border border-quantum-border rounded-xl px-3 py-1.5 text-xs text-text-muted">
                  <span className="text-[11px] font-mono text-gold-amber font-semibold uppercase">De:</span>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="bg-transparent text-text-main text-xs focus:outline-none [color-scheme:dark]"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-quantum-bg border border-quantum-border rounded-xl px-3 py-1.5 text-xs text-text-muted">
                  <span className="text-[11px] font-mono text-gold-amber font-semibold uppercase">Até:</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="bg-transparent text-text-main text-xs focus:outline-none [color-scheme:dark]"
                  />
                </div>

                {(dateFrom || dateTo) && (
                  <button
                    onClick={() => {
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-danger-red/10 hover:bg-danger-red/20 border border-danger-red/30 text-danger-red text-xs font-semibold transition-all cursor-pointer"
                    title="Limpar filtros de data"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
              <span className="text-xs text-text-muted font-medium shrink-0">Status:</span>
              {(['Todos', 'Ativo', 'Bloqueado', 'Pendente'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                    statusFilter === st
                      ? 'bg-gold-amber/20 text-gold-amber border border-gold-amber/40'
                      : 'bg-overlay-soft text-text-muted hover:bg-overlay-medium hover:text-text-main'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

      {/* Main Table */}
      {loading ? (
        <div className="text-center p-12 bg-quantum-card border border-quantum-border rounded-3xl">
          <p className="text-text-muted animate-pulse">Sintonizando lista de usuários do Firestore...</p>
        </div>
      ) : !error && (
        <div className="bg-quantum-card border border-quantum-border rounded-3xl overflow-hidden shadow-2xl">
          {filteredUsers.length === 0 ? (
            <div className="text-center p-12 text-text-muted">
              Nenhum usuário encontrado para os filtros selecionados.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-quantum-border bg-overlay-soft">
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Usuário</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Contato</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Último Login</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Plano de Assinatura</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Progresso</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Status</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted">Equipe</th>
                    <th className="p-4 text-xs font-mono uppercase text-text-muted text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isMaster = isUserAdmin(u);

                    return (
                      <tr key={u.id} className="border-b border-quantum-border/60 hover:bg-overlay-soft transition-colors">
                        {/* User Display Name & Badges */}
                        <td className="p-4">
                          <div className="font-semibold text-text-main text-sm flex items-center gap-2">
                            {u.displayName}
                            {isMaster && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">
                                Master
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-text-muted font-mono mt-0.5 break-all">{u.email}</div>
                        </td>

                        {/* Contact */}
                        <td className="p-4 text-xs text-text-muted">
                          {u.phone ? (
                            <span className="font-mono text-emerald-400">{u.phone}</span>
                          ) : (
                            <span className="text-text-muted italic">Não informado</span>
                          )}
                        </td>

                        {/* Last Login Date & Inactivity Badge */}
                        <td className="p-4 text-xs">
                          {(() => {
                            const inactivity = calculateInactivityMetrics(u.lastLoginAt || u.lastActivityDate, u.avgCoherence || 0);
                            return (
                              <div className="flex flex-col gap-1 items-start">
                                <span className="font-mono text-gold-amber font-medium bg-gold-amber/10 border border-gold-amber/20 px-2 py-1 rounded-md inline-block">
                                  {formatLastLogin(u.lastLoginAt)}
                                </span>
                                {inactivity.hasInactivityAlert && (
                                  <span className="text-[10px] font-mono font-bold text-gold-amber bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded flex items-center gap-1 animate-pulse">
                                    <AlertTriangle className="w-3 h-3 text-gold-amber" />
                                    Inativo há {inactivity.daysInactive}d (-{inactivity.decayPercent}%)
                                  </span>
                                )}
                              </div>
                            );
                          })()}
                        </td>

                        {/* Plan Dropdown */}
                        <td className="p-4">
                          <select
                            value={u.plan || 'Plano Básico'}
                            onChange={(e) => handleUpdatePlan(u.id, e.target.value as UserPlan)}
                            className="bg-quantum-bg border border-quantum-border rounded-lg px-2.5 py-1.5 text-xs text-text-main focus:outline-none focus:border-gold-amber/50 font-medium cursor-pointer w-full"
                          >
                            <option value="Plano Básico">Básico</option>
                            <option value="Plano Intermediário">Intermediário</option>
                            <option value="Plano Avançado">Avançado</option>
                          </select>
                        </td>

                        {/* Progress / Activity Summary */}
                        <td className="p-4 text-xs">
                          <div className="flex flex-col gap-1">
                            <span className="text-text-muted font-medium">Check-ins: <span className="text-text-main font-bold">{u.totalCheckIns || 0}</span></span>
                            <span className="text-text-muted font-medium">Coerência: <span className="text-gold-amber font-bold">{u.avgCoherence || 0}%</span></span>
                            <span className="text-[10px] text-text-muted">{u.hasIdentity ? '✅ Ident. Mapeada' : '⏳ Ident. Pendente'}</span>
                          </div>
                        </td>

                        {/* Status Selection / Toggle */}
                        <td className="p-4">
                          {isMaster ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-success-green/20 text-success-green border border-success-green/30">
                              <CheckCircle2 className="w-3 h-3" /> Imune / Ativo
                            </span>
                          ) : (
                            <select
                              value={u.status || 'Ativo'}
                              onChange={(e) => handleUpdateStatus(u, e.target.value as UserStatus)}
                              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold focus:outline-none cursor-pointer border ${
                                u.status === 'Ativo'
                                  ? 'bg-success-green/20 text-success-green border-success-green/30'
                                  : u.status === 'Bloqueado'
                                  ? 'bg-danger-red/20 text-danger-red border-danger-red/30'
                                  : 'bg-gold-amber/20 text-gold-amber border-gold-amber/30'
                              }`}
                            >
                              <option value="Ativo">Ativo</option>
                              <option value="Bloqueado">Bloqueado (Sem Acesso)</option>
                              <option value="Pendente">Pendente</option>
                            </select>
                          )}
                        </td>

                        {/* Team Member Count */}
                        <td className="p-4 text-xs text-text-muted">
                          <span className="font-mono font-semibold text-text-main">
                            {(u.teamMembers || []).length}
                          </span>
                          <span className="text-text-muted"> auxiliares</span>
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Report Button */}
                            <button
                              onClick={() => handleOpenReport(u)}
                              title="Análise do Mês e Relatório do Aluno"
                              className="flex items-center gap-1 text-xs font-bold text-gold-amber bg-gold-amber/10 hover:bg-gold-amber/20 border border-gold-amber/30 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer shadow-sm"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Relatório</span>
                            </button>

                            {/* Personification button */}
                            <button
                              onClick={() => handlePersonify(u)}
                              title="Visualizar Painel como este Usuário"
                              className="flex items-center gap-1 text-xs font-bold text-terracotta bg-terracotta/20 hover:bg-terracotta/35 border border-terracotta/40 px-2.5 py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Acessar Painel</span>
                            </button>

                            {/* Edit Modal Button */}
                            <button
                              onClick={() => handleOpenEdit(u)}
                              title="Editar Dados Cadastrais"
                              className="p-1.5 rounded-lg bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main border border-quantum-border transition-all cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-quantum-backdrop backdrop-blur-md">
          <div className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative animate-in zoom-in-95">
            <h3 className="text-xl font-display font-bold text-text-main mb-1">Editar Dados do Usuário</h3>
            <p className="text-xs text-text-muted mb-6">Altere detalhes cadastrais, plano e permissões diretamente no Firestore.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3.5 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">E-mail de Login</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3.5 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Telefone / WhatsApp</label>
                <input
                  type="text"
                  placeholder="(11) 99999-9999"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3.5 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Plano de Assinatura</label>
                <select
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value as UserPlan)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3.5 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50"
                >
                  <option value="Plano Básico">Plano Básico (até 2 auxiliares)</option>
                  <option value="Plano Intermediário">Plano Intermediário (até 5 auxiliares)</option>
                  <option value="Plano Avançado">Plano Avançado (até 10 auxiliares)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Status de Acesso</label>
                {isUserAdmin(editingUser) ? (
                  <p className="text-xs text-amber-300 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 font-medium">
                    👑 Admin Master possui Imunidade Total (Sempre Ativo).
                  </p>
                ) : (
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                    className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3.5 py-2 text-sm text-text-main focus:outline-none focus:border-gold-amber/50"
                  >
                    <option value="Ativo">Ativo</option>
                    <option value="Bloqueado">Bloqueado (Inadimplente)</option>
                    <option value="Pendente">Pendente</option>
                  </select>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-quantum-border">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main text-xs font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-terracotta to-gold-amber text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-terracotta/30"
              >
                {savingEdit ? 'Salvando...' : 'Salvar Alterações'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Monthly Report Modal */}
      {reportUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 bg-quantum-backdrop backdrop-blur-md overflow-y-auto">
          <div className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-3xl w-full shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-quantum-border">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-gold-amber/15 text-gold-amber border border-gold-amber/30">
                    <BarChart3 className="w-5 h-5" />
                  </span>
                  <h3 className="text-xl font-display font-bold text-text-main">Relatório de Transição do Aluno</h3>
                </div>
                <p className="text-xs text-text-muted mt-1">
                  Análise consolidada do mês para <strong className="text-text-main">{reportUser.profile?.displayName}</strong> ({reportUser.profile?.email})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyReportText}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-main text-xs font-semibold border border-quantum-border transition-all cursor-pointer"
                >
                  {copiedReport ? <Check className="w-4 h-4 text-success-green" /> : <Share2 className="w-4 h-4 text-gold-amber" />}
                  <span>{copiedReport ? 'Copiado!' : 'Copiar Resumo'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const u = reportUser.profile;
                    setReportUser(null);
                    handlePersonify(u);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-terracotta/20 hover:bg-terracotta/35 text-terracotta text-xs font-bold border border-terracotta/40 transition-all cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Acessar Painel</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportUser(null)}
                  className="p-1.5 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {reportUser.loading ? (
              <div className="py-16 text-center text-text-muted flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-gold-amber border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-mono">Carregando dados frequenciais do aluno no Firestore...</p>
              </div>
            ) : (
              <div className="space-y-6 mt-6">
                {/* 4 Cards de Métricas Principais */}
                {(() => {
                  const d = reportUser.data;
                  const checkIns = d?.checkIns || [];
                  const totalCheckIns = checkIns.length;
                  const avgCoherence = totalCheckIns > 0
                    ? Math.round(checkIns.reduce((acc, c) => acc + c.coherence, 0) / totalCheckIns)
                    : reportUser.profile?.avgCoherence || 0;
                  
                  const lastCheckIn = checkIns.length > 0 ? checkIns[checkIns.length - 1].date : null;
                  const lastActivity = lastCheckIn || reportUser.profile?.lastLoginAt;
                  const inactivity = calculateInactivityMetrics(lastActivity, avgCoherence);

                  const syncsCount = (d?.timeline || []).filter(t => t.type === 'synchronicity').length;
                  const rewritesCount = (d?.timeline || []).filter(t => t.type === 'past').length;
                  const echoTest = d?.latestEchoTest;

                  return (
                    <>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div className="bg-quantum-elevated border border-quantum-border p-4 rounded-2xl">
                          <div className="text-[11px] font-mono uppercase text-text-muted mb-1 flex items-center gap-1">
                            <Activity className="w-3.5 h-3.5 text-gold-amber" /> Coerência
                          </div>
                          <div className="text-2xl font-display font-bold text-gold-amber">
                            {inactivity.hasInactivityAlert ? inactivity.effectiveCoherence : avgCoherence}%
                          </div>
                          <div className="text-[10px] text-text-muted mt-1">
                            {inactivity.hasInactivityAlert ? `Base: ${avgCoherence}% (-${inactivity.decayPercent}%)` : 'Alinhamento em dia'}
                          </div>
                        </div>

                        <div className="bg-quantum-elevated border border-quantum-border p-4 rounded-2xl">
                          <div className="text-[11px] font-mono uppercase text-text-muted mb-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gold-amber" /> Check-ins
                          </div>
                          <div className="text-2xl font-display font-bold text-gold-amber">{totalCheckIns}</div>
                          <div className="text-[10px] text-text-muted mt-1">Registros no Diário</div>
                        </div>

                        <div className="bg-quantum-elevated border border-quantum-border p-4 rounded-2xl">
                          <div className="text-[11px] font-mono uppercase text-text-muted mb-1 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-terracotta" /> Sincronicidades
                          </div>
                          <div className="text-2xl font-display font-bold text-terracotta">{syncsCount}</div>
                          <div className="text-[10px] text-text-muted mt-1">Sinais Mapeados</div>
                        </div>

                        <div className="bg-quantum-elevated border border-quantum-border p-4 rounded-2xl">
                          <div className="text-[11px] font-mono uppercase text-text-muted mb-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-success-green" /> Passado Reescrito
                          </div>
                          <div className="text-2xl font-display font-bold text-success-green">{rewritesCount}</div>
                          <div className="text-[10px] text-text-muted mt-1">Eventos Ressignificados</div>
                        </div>
                      </div>

                      {/* Alerta de Inatividade e Declínio de Salto (Adimo) */}
                      {inactivity.hasInactivityAlert && (
                        <div className="bg-amber-500/10 border border-amber-500/40 p-4 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                              <AlertTriangle className="w-5 h-5 animate-pulse" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-gold-amber uppercase font-mono">Alerta Adimo: Inatividade Detectada</span>
                                <span className="text-[10px] bg-amber-500/20 text-gold-amber px-2 py-0.5 rounded font-mono font-bold">
                                  {inactivity.daysInactive} dias sem acesso
                                </span>
                              </div>
                              <p className="text-xs text-text-main/80">
                                O aluno está perdendo a ancoragem da Persona B. O Salto Quântico regrediu <strong className="text-gold-amber">-{inactivity.decayPercent}%</strong> (Coerência atual: {inactivity.effectiveCoherence}%).
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyPoliteReminder(inactivity.daysInactive, inactivity.decayPercent)}
                            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-gold-amber text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0"
                          >
                            <MessageCircle className="w-4 h-4 text-gold-amber" />
                            <span>{copiedReminder ? 'Lembrete Copiado!' : 'Copiar Lembrete no WhatsApp'}</span>
                          </button>
                        </div>
                      )}

                      {/* Gráfico Temporal de Transição de Persona */}
                      <PersonaTransitionChart checkIns={checkIns} lastActivityDate={lastActivity} />

                      {/* Diagnóstico de Crenças Limitantes (Teste do Eco) */}
                      <div className="bg-amber-500/10 border border-amber-500/25 p-5 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-amber">
                          <Brain className="w-4 h-4 text-gold-amber" />
                          <span>Diagnóstico Provável da Crença Limitante (Teste do Eco)</span>
                        </div>

                        {echoTest?.egoResistancePattern ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="bg-quantum-bg p-3 rounded-xl border border-quantum-border">
                              <span className="block text-[10px] font-mono text-gold-amber uppercase font-bold mb-1">Padrão de Autossabotagem Mapeado:</span>
                              <p className="text-text-main leading-relaxed italic">"{echoTest.egoResistancePattern}"</p>
                            </div>
                            <div className="bg-quantum-bg p-3 rounded-xl border border-quantum-border">
                              <span className="block text-[10px] font-mono text-success-green uppercase font-bold mb-1">Comando de Contra-Ataque Consciente:</span>
                              <p className="text-success-green leading-relaxed italic">"{echoTest.counterAttackCommand || 'Não configurado'}"</p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-text-muted italic">
                            O aluno ainda não gerou um diagnóstico de crença limitante no Oráculo Quântico ou cadastro manual.
                          </p>
                        )}
                      </div>

                      {/* Mapeamento de Transição: Persona A vs Persona B */}
                      <div className="bg-quantum-elevated border border-quantum-border p-5 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-amber">
                          <Zap className="w-4 h-4 text-gold-amber" />
                          <span>Mapeamento de Transição de Identidade (Persona A ➔ Persona B)</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                          {/* Persona A */}
                          <div className="bg-danger-red/10 border border-danger-red/20 p-4 rounded-xl space-y-2">
                            <span className="block font-bold text-danger-red text-xs border-b border-danger-red/20 pb-1 uppercase">Persona A (Velho Eu / Limitação)</span>
                            <p className="text-text-main"><strong>Narrativa:</strong> {d?.personaA?.narrative || 'Não preenchida'}</p>
                            <p className="text-text-muted text-[11px]"><strong>Pensamentos:</strong> {d?.personaA?.thoughts || 'N/A'}</p>
                            <p className="text-text-muted text-[11px]"><strong>Sentimentos:</strong> {d?.personaA?.feelings || 'N/A'}</p>
                          </div>

                          {/* Persona B */}
                          <div className="bg-success-green/10 border border-success-green/20 p-4 rounded-xl space-y-2">
                            <span className="block font-bold text-success-green text-xs border-b border-success-green/20 pb-1 uppercase">Persona B (Novo Eu / Expansão)</span>
                            <p className="text-text-main"><strong>Narrativa:</strong> {d?.personaB?.narrative || 'Não preenchida'}</p>
                            <p className="text-text-muted text-[11px]"><strong>Pensamentos:</strong> {d?.personaB?.thoughts || 'N/A'}</p>
                            <p className="text-text-muted text-[11px]"><strong>Sentimentos:</strong> {d?.personaB?.feelings || 'N/A'}</p>
                          </div>
                        </div>
                      </div>

                      {/* Análise Mensal & Recomendações do Facilitador */}
                      <div className="bg-terracotta/10 border border-terracotta/20 p-5 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta">
                          <TrendingUp className="w-4 h-4 text-terracotta" />
                          <span>Síntese de Acompanhamento Mensal</span>
                        </div>
                        <p className="text-xs text-text-main leading-relaxed">
                          {totalCheckIns >= 5
                            ? `O aluno apresenta constância positiva com ${totalCheckIns} check-ins e coerência média de ${avgCoherence}%. Recomendado reforçar a ancoragem no Comando de Contra-Ataque da crença limitante.`
                            : `O aluno realizou apenas ${totalCheckIns} check-in(s) no período. Orientação recomendada: incentivar o hábito de registro diário do Diário Frequencial para estabilizar o Índice de Coerência Quântica.`}
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-quantum-border">
              <button
                type="button"
                onClick={() => setReportUser(null)}
                className="px-5 py-2 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-main text-xs font-bold transition-colors cursor-pointer"
              >
                Fechar Relatório
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
