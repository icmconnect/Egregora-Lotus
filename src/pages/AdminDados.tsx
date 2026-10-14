import React, { useEffect, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import {
  ArrowLeft,
  Users,
  TrendingUp,
  Activity,
  BarChart3,
  AlertTriangle,
  ExternalLink,
  Eye,
  Heart,
  Zap,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Clock,
  Phone,
  Search,
  X,
  Sparkles,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import LotusLogo from '../components/LotusLogo';

interface Student {
  id: string;
  displayName: string;
  email: string;
  phone?: string;
  status_assinatura?: string;
  plan?: string;
  avgCoherence: number;
  daysInactive: number;
  lastLoginAtMs: number;
  createdAtMs: number;
}

function parseTimestamp(val: any): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (typeof val?.toMillis === 'function') return val.toMillis();
  if (typeof val?.toDate === 'function') return val.toDate().getTime();
  if (typeof val?.seconds === 'number') return val.seconds * 1000;
  if (typeof val === 'string') {
    const t = new Date(val).getTime();
    return isNaN(t) ? 0 : t;
  }
  return 0;
}

function getWhatsAppUrl(phone?: string, name?: string): string {
  const cleanPhone = (phone || '').replace(/\D/g, '');
  const greeting = name ? `Olá ${name.trim()}!` : 'Olá!';
  const message = `${greeting} Sentimos sua falta na Egrégora Lotus. Está tudo bem? Podemos ajudar em algo?`;
  const encoded = encodeURIComponent(message);

  if (!cleanPhone) {
    return `https://wa.me/?text=${encoded}`;
  }

  const fullPhone =
    cleanPhone.length === 10 || cleanPhone.length === 11
      ? `55${cleanPhone}`
      : cleanPhone;

  return `https://wa.me/${fullPhone}?text=${encoded}`;
}

export default function AdminDados() {
  const { isMasterAdmin } = useAppContext();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState<'inativos7' | 'inativos30' | null>(null);
  const [modalSearch, setModalSearch] = useState('');

  const GA4_LINK = 'https://analytics.google.com/analytics/web/#/a410115643p556663951/reports/reportinghub';
  const CLARITY_LINK = 'https://clarity.microsoft.com/projects/view/ytgwgrcluo/dashboard';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const now = Date.now();
        const loaded: Student[] = [];

        usersSnap.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.isAnonymous || data.isEmailFallbackGuest) return;

          const createdAtMs = parseTimestamp(data.createdAt) || now;
          const lastLoginAtMs =
            parseTimestamp(data.lastLoginAt) ||
            parseTimestamp(data.lastActivityDate) ||
            createdAtMs;

          const daysInactive =
            lastLoginAtMs > 0
              ? Math.max(0, Math.floor((now - lastLoginAtMs) / (24 * 60 * 60 * 1000)))
              : 999;

          const coherence =
            typeof data.avgCoherence === 'number' && !isNaN(data.avgCoherence)
              ? Math.max(0, Math.min(100, Math.round(data.avgCoherence)))
              : 0;

          loaded.push({
            id: docSnap.id,
            displayName: data.displayName || data.name || 'Aluno(a)',
            email: data.email || 'Não informado',
            phone: data.phone || '',
            status_assinatura: (data.status_assinatura || '').toLowerCase(),
            plan: data.plan || 'Plano Avançado',
            avgCoherence: coherence,
            daysInactive,
            lastLoginAtMs,
            createdAtMs
          });
        });

        setStudents(loaded);
      } catch (err) {
        console.error('[AdminDados] Erro ao carregar alunos:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isMasterAdmin) {
      fetchData();
    }
  }, [isMasterAdmin]);

  // Cálculos Estratégicos
  const metrics = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const sixtyDaysAgo = now - 60 * 24 * 60 * 60 * 1000;

    const totalAlunos = students.length;
    const alunosAtivos = students.filter((s) => s.status_assinatura === 'ativo').length;
    const inativos7 = students.filter((s) => s.daysInactive >= 7);
    const inativos30 = students.filter((s) => s.daysInactive >= 30);

    // Coerência média com fallback 0
    const studentsWithCoherence = students.filter((s) => s.avgCoherence > 0);
    const mediaCoerencia =
      studentsWithCoherence.length > 0
        ? Math.round(
            studentsWithCoherence.reduce((acc, s) => acc + s.avgCoherence, 0) /
              studentsWithCoherence.length
          )
        : 0;

    // Aquisição
    const novos7d = students.filter((s) => s.createdAtMs >= sevenDaysAgo).length;
    const novos30d = students.filter((s) => s.createdAtMs >= thirtyDaysAgo).length;
    const novos30dAnteriores = students.filter(
      (s) => s.createdAtMs >= sixtyDaysAgo && s.createdAtMs < thirtyDaysAgo
    ).length;
    const diff30d = novos30d - novos30dAnteriores;

    // Linha do tempo de novos alunos por dia (últimos 30 dias)
    const chartData30d: { date: string; novos: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const dayEnd = dayStart + 24 * 60 * 60 * 1000;
      const count = students.filter(
        (s) => s.createdAtMs >= dayStart && s.createdAtMs < dayEnd
      ).length;

      const dateLabel = `${String(d.getDate()).padStart(2, '0')}/${String(
        d.getMonth() + 1
      ).padStart(2, '0')}`;
      chartData30d.push({ date: dateLabel, novos: count });
    }

    // Top 10 Inativos
    const top10Inativos = [...students]
      .sort((a, b) => b.daysInactive - a.daysInactive)
      .slice(0, 10);

    // Engajamento / Coerência
    const coerenciaAlta = students.filter((s) => s.avgCoherence >= 70).length;
    const coerenciaBaixa = students.filter((s) => s.avgCoherence < 40).length;
    const coerenciaMediaFaixa = students.filter(
      (s) => s.avgCoherence >= 40 && s.avgCoherence < 70
    ).length;

    const barDataCoerencia = [
      { faixa: '0-40% (Baixa)', alunos: coerenciaBaixa, fill: '#ef4444' },
      { faixa: '40-70% (Média)', alunos: coerenciaMediaFaixa, fill: '#d4af37' },
      { faixa: '70-100% (Alta)', alunos: coerenciaAlta, fill: '#10b981' }
    ];

    // Status do Alerta Topo
    const isRedAlert = novos7d === 0;
    const isYellowAlert = inativos30.length > 10;

    // Sugestões Estratégicas
    const sugestoes: { type: 'danger' | 'warning' | 'success' | 'info'; text: string }[] = [];

    if (novos7d === 0) {
      sugestoes.push({
        type: 'danger',
        text: 'Nenhuma venda registrada nos últimos 7 dias. Verifique se o tráfego do Instagram oscilou, se o checkout da Eduzz está respondendo e se a precificação da oferta está correta.'
      });
    } else if (novos7d >= 3) {
      sugestoes.push({
        type: 'success',
        text: `Excelente tração de aquisição: ${novos7d} novos alunos ingressaram nos últimos 7 dias. Mantenha os canais ativos!`
      });
    }

    if (inativos30.length > 10) {
      sugestoes.push({
        type: 'warning',
        text: `${inativos30.length} alunos estão inativos há 30+ dias (risco iminente de desengajamento/cancelamento). Recomendamos disparar um contato pelo WhatsApp oferecendo apoio com a mentora.`
      });
    }

    if (inativos7.length === 0 && totalAlunos > 0) {
      sugestoes.push({
        type: 'success',
        text: 'Todos os alunos realizaram check-in ou login nos últimos 7 dias. Retenção exemplar no ecossistema!'
      });
    }

    if (mediaCoerencia > 0 && mediaCoerencia < 50) {
      sugestoes.push({
        type: 'warning',
        text: `Coerência quântica média em ${mediaCoerencia}%. Considere disparar um aviso motivacional no sino convidando os alunos a ancorar o Ponto Zero ou realizar a Meditação de Alinhamento.`
      });
    } else if (mediaCoerencia >= 70) {
      sugestoes.push({
        type: 'success',
        text: `Coerência quântica média alta (${mediaCoerencia}%). O campo coletivo está respondendo com alta sincronia.`
      });
    }

    return {
      totalAlunos,
      alunosAtivos,
      inativos7,
      inativos30,
      mediaCoerencia,
      novos7d,
      novos30d,
      diff30d,
      chartData30d,
      top10Inativos,
      coerenciaAlta,
      coerenciaBaixa,
      barDataCoerencia,
      isRedAlert,
      isYellowAlert,
      sugestoes
    };
  }, [students]);

  // Alunos no Modal Aberto
  const modalStudents = useMemo(() => {
    if (!activeModal) return [];
    const baseList = activeModal === 'inativos7' ? metrics.inativos7 : metrics.inativos30;
    if (!modalSearch.trim()) return baseList;
    const term = modalSearch.toLowerCase();
    return baseList.filter(
      (s) =>
        s.displayName.toLowerCase().includes(term) ||
        s.email.toLowerCase().includes(term) ||
        (s.phone && s.phone.includes(term))
    );
  }, [activeModal, metrics.inativos7, metrics.inativos30, modalSearch]);

  if (!isMasterAdmin) {
    return (
      <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-center">
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-8 max-w-md shadow-2xl">
          <AlertTriangle className="w-10 h-10 text-danger-red mx-auto mb-4" />
          <h1 className="text-lg font-display font-bold text-text-main mb-2">Acesso Restrito</h1>
          <p className="text-sm text-text-muted">Esta página é exclusiva para administradores master da Egrégora Lotus.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-quantum-bg text-text-main pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Header Principal */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-quantum-border pb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/app/admin"
              className="p-2 rounded-xl bg-quantum-card border border-quantum-border hover:bg-quantum-elevated text-gold-amber transition-colors shadow-sm"
              title="Voltar ao Painel Admin"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <LotusLogo size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-display font-bold text-text-main">Central de Comando & Estratégia</h1>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-gold-amber/15 text-gold-amber border border-gold-amber/30 font-bold">
                  Decisão em Tempo Real
                </span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Aquisição, retenção, riscos de cancelamento e diagnósticos de engajamento do ecossistema.
              </p>
            </div>
          </div>
          <span className="text-[11px] text-text-muted font-mono self-start sm:self-center bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
            {loading ? 'Carregando banco...' : `${metrics.totalAlunos} alunos sincronizados`}
          </span>
        </div>

        {/* BLOCO 1 — ALERTA NO TOPO */}
        {!loading && (
          <div
            className={`p-4 md:p-5 rounded-2xl border transition-all shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              metrics.isRedAlert
                ? 'bg-danger-red/15 border-danger-red/40 text-danger-red shadow-danger-red/5'
                : metrics.isYellowAlert
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 shadow-amber-500/5'
                : 'bg-success-green/10 border-success-green/30 text-success-green shadow-success-green/5'
            }`}
          >
            <div className="flex items-center gap-3">
              {metrics.isRedAlert ? (
                <AlertCircle className="w-6 h-6 text-danger-red shrink-0" />
              ) : metrics.isYellowAlert ? (
                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-success-green shrink-0" />
              )}
              <div>
                <p className="text-xs uppercase font-mono font-bold tracking-wider">Status Operacional do Campo</p>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-sm font-semibold text-text-main">
                  <span>
                    {metrics.novos7d === 0 ? '🔴' : '🟢'} <strong>{metrics.novos7d}</strong> novos alunos nos últimos 7 dias
                  </span>
                  <span className="opacity-40">•</span>
                  <span>
                    {metrics.inativos30.length > 10 ? '🔴' : metrics.inativos30.length > 0 ? '🟡' : '🟢'}{' '}
                    <strong>{metrics.inativos30.length}</strong> alunos inativos há 30+ dias
                  </span>
                </div>
              </div>
            </div>

            <div className="text-xs font-mono font-bold self-end md:self-auto px-3 py-1 rounded-lg bg-black/30 border border-white/10 text-text-main">
              {metrics.isRedAlert
                ? 'Alerta Crítico: Estagnação em 7 dias'
                : metrics.isYellowAlert
                ? 'Atenção: Risco de Evasão Elevado'
                : 'Operação Estável & Fluindo'}
            </div>
          </div>
        )}

        {/* BLOCO 2 — VISÃO GERAL (4 cards principais + Coerência) */}
        <div>
          <h2 className="text-xs font-mono uppercase tracking-wider text-gold-amber font-bold mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Visão Geral do Ecossistema
          </h2>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
            {/* Total de Alunos */}
            <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] text-text-muted font-mono uppercase tracking-wider block">Total Alunos</span>
              <div className="text-2xl md:text-3xl font-display font-bold text-text-main">{metrics.totalAlunos}</div>
              <span className="text-[10px] text-text-muted">Cadastrados no app</span>
            </div>

            {/* Assinaturas Ativas */}
            <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] text-success-green font-mono uppercase tracking-wider block">Assinaturas Ativas</span>
              <div className="text-2xl md:text-3xl font-display font-bold text-success-green">{metrics.alunosAtivos}</div>
              <span className="text-[10px] text-text-muted">Status: ativo</span>
            </div>

            {/* Inativos há 7+ dias (CLICÁVEL) */}
            <button
              type="button"
              onClick={() => {
                setModalSearch('');
                setActiveModal('inativos7');
              }}
              className="bg-quantum-card border border-amber-500/30 hover:border-amber-500 rounded-2xl p-4 text-left transition-all hover:scale-[1.02] cursor-pointer group shadow-sm"
              title="Clique para ver os alunos inativos há 7+ dias"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-amber-400 font-mono uppercase tracking-wider">Inativos 7d+</span>
                <span className="text-[9px] text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded font-bold group-hover:bg-amber-400 group-hover:text-black transition-colors">
                  Ver lista →
                </span>
              </div>
              <div className="text-2xl md:text-3xl font-display font-bold text-amber-400">{metrics.inativos7.length}</div>
              <span className="text-[10px] text-text-muted">Sem check-in há 1 semana</span>
            </button>

            {/* Inativos há 30+ dias (CLICÁVEL) */}
            <button
              type="button"
              onClick={() => {
                setModalSearch('');
                setActiveModal('inativos30');
              }}
              className="bg-quantum-card border border-danger-red/30 hover:border-danger-red rounded-2xl p-4 text-left transition-all hover:scale-[1.02] cursor-pointer group shadow-sm"
              title="Clique para ver os alunos inativos há 30+ dias"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-danger-red font-mono uppercase tracking-wider">Inativos 30d+</span>
                <span className="text-[9px] text-danger-red bg-danger-red/10 px-1.5 py-0.5 rounded font-bold group-hover:bg-danger-red group-hover:text-white transition-colors">
                  Ver lista →
                </span>
              </div>
              <div className="text-2xl md:text-3xl font-display font-bold text-danger-red">{metrics.inativos30.length}</div>
              <span className="text-[10px] text-text-muted">Risco alto de cancelamento</span>
            </button>

            {/* Coerência Média */}
            <div className="col-span-2 lg:col-span-1 bg-quantum-card border border-quantum-border rounded-2xl p-4 space-y-1 shadow-sm">
              <span className="text-[10px] text-neon-cyan font-mono uppercase tracking-wider block">Coerência Média</span>
              <div className="text-2xl md:text-3xl font-display font-bold text-neon-cyan">{metrics.mediaCoerencia}%</div>
              <span className="text-[10px] text-text-muted">Média do campo geral</span>
            </div>
          </div>
        </div>

        {/* BLOCO 3 — AQUISIÇÃO (VENDAS) */}
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-quantum-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gold-amber" />
                <h3 className="text-lg font-display font-bold text-text-main">1. Estamos Vendendo? (Aquisição)</h3>
              </div>
              <p className="text-xs text-text-muted">Novas matrículas e ritmo de entrada dos últimos 30 dias.</p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
                7 dias: <strong className="text-gold-amber">{metrics.novos7d} novos</strong>
              </div>
              <div className="bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
                30 dias: <strong className="text-gold-amber">{metrics.novos30d} novos</strong>
              </div>
              <div className="bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
                Ritmo vs mês anterior:{' '}
                <strong
                  className={
                    metrics.diff30d > 0
                      ? 'text-success-green'
                      : metrics.diff30d < 0
                      ? 'text-danger-red'
                      : 'text-text-muted'
                  }
                >
                  {metrics.diff30d > 0 ? `+${metrics.diff30d}` : metrics.diff30d}
                </strong>
              </div>
            </div>
          </div>

          {/* Gráfico de Linha: Novos alunos por dia nos últimos 30 dias */}
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted block mb-2">
              Curva Diária de Novos Alunos (Últimos 30 Dias)
            </span>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.chartData30d} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="date" stroke="#888" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#888" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121118',
                      borderColor: 'rgba(212,175,55,0.3)',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    labelStyle={{ color: '#d4af37', fontWeight: 'bold' }}
                    formatter={(value: any) => [`${value} novo(s)`, 'Cadastros']}
                  />
                  <Line
                    type="monotone"
                    dataKey="novos"
                    stroke="#d4af37"
                    strokeWidth={2.5}
                    dot={{ fill: '#d4af37', r: 3 }}
                    activeDot={{ r: 6, fill: '#fff', stroke: '#d4af37', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* BLOCO 4 — RETENÇÃO / RISCO */}
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-quantum-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-display font-bold text-text-main">2. Estamos Perdendo Alunos? (Retenção & Risco)</h3>
              </div>
              <p className="text-xs text-text-muted">Top 10 alunos com maior tempo sem check-in ou login ativo.</p>
            </div>
            <span className="text-[11px] text-text-muted font-mono">
              Ação recomendada: Enviar mensagem no WhatsApp para reancorar
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-quantum-border text-text-muted text-[10px] uppercase font-mono tracking-wider">
                  <th className="py-2.5 px-3">Aluno</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Dias Inativo</th>
                  <th className="py-2.5 px-3">Coerência</th>
                  <th className="py-2.5 px-3 text-right">Ação Direta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-quantum-border/60">
                {metrics.top10Inativos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-text-muted">
                      Nenhum aluno registrado no banco de dados.
                    </td>
                  </tr>
                ) : (
                  metrics.top10Inativos.map((student) => (
                    <tr key={student.id} className="hover:bg-quantum-elevated/40 transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-text-main">{student.displayName}</div>
                        <div className="text-[11px] text-text-muted truncate max-w-[200px]">{student.email}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                            student.status_assinatura === 'ativo'
                              ? 'bg-success-green/15 text-success-green border border-success-green/30'
                              : 'bg-overlay-soft text-text-muted border border-quantum-border'
                          }`}
                        >
                          {student.status_assinatura || 'indefinido'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`font-mono font-bold ${
                            student.daysInactive >= 30
                              ? 'text-danger-red'
                              : student.daysInactive >= 7
                              ? 'text-amber-400'
                              : 'text-success-green'
                          }`}
                        >
                          {student.daysInactive >= 900 ? 'Nunca logou' : `${student.daysInactive} dias`}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-mono text-neon-cyan font-semibold">
                          {student.avgCoherence > 0 ? `${student.avgCoherence}%` : '0%'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <a
                          href={getWhatsAppUrl(student.phone, student.displayName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-success-green/15 hover:bg-success-green/25 text-success-green border border-success-green/30 rounded-xl font-bold text-[11px] transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
                          title="Abrir WhatsApp com mensagem acolhedora"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* BLOCO 5 — ENGAJAMENTO & COERÊNCIA */}
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-quantum-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-neon-cyan" />
                <h3 className="text-lg font-display font-bold text-text-main">3. Onde está o Gargalo? (Engajamento)</h3>
              </div>
              <p className="text-xs text-text-muted">Distribuição dos alunos por faixa de coerência vibracional.</p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
                Coerência Alta (&gt;70%): <strong className="text-success-green">{metrics.coerenciaAlta}</strong>
              </div>
              <div className="bg-overlay-soft px-3 py-1.5 rounded-xl border border-quantum-border">
                Coerência Baixa (&lt;40%): <strong className="text-danger-red">{metrics.coerenciaBaixa}</strong>
              </div>
            </div>
          </div>

          {/* Gráfico de Barras: Distribuição de Coerência */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.barDataCoerencia} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="faixa" stroke="#888" fontSize={10} tickLine={false} />
                  <YAxis allowDecimals={false} stroke="#888" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#121118',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '0.75rem',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                    formatter={(value: any) => [`${value} aluno(s)`, 'Alunos']}
                  />
                  <Bar dataKey="alunos" radius={[6, 6, 0, 0]}>
                    {metrics.barDataCoerencia.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-quantum-elevated/50 border border-quantum-border rounded-2xl p-4 space-y-3 text-xs leading-relaxed">
              <span className="text-[10px] font-mono uppercase font-bold text-gold-amber block">Leitura do Campo:</span>
              <p className="text-text-muted">
                • <strong>0 a 40%:</strong> Alunos absorvendo ruído mental ou resistência ao desapego da Persona A.
              </p>
              <p className="text-text-muted">
                • <strong>40 a 70%:</strong> Zona de transição ativa. O aluno está aplicando técnicas de metacognição.
              </p>
              <p className="text-text-muted">
                • <strong>70 a 100%:</strong> Coerência alta e estabilizada na nova Persona B.
              </p>
            </div>
          </div>
        </div>

        {/* BLOCO 6 — SUGESTÕES ESTRATÉGICAS ("O que fazer agora") */}
        <div className="bg-quantum-card border border-gold-amber/30 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-quantum-border pb-3">
            <Zap className="w-5 h-5 text-gold-amber" />
            <h3 className="text-lg font-display font-bold text-text-main">4. O Que Fazer Agora? (Plano Tático)</h3>
          </div>

          <div className="space-y-3">
            {metrics.sugestoes.map((sug, i) => (
              <div
                key={i}
                className={`p-4 rounded-2xl border text-xs leading-relaxed flex items-start gap-3 ${
                  sug.type === 'danger'
                    ? 'bg-danger-red/10 border-danger-red/30 text-danger-red'
                    : sug.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : sug.type === 'success'
                    ? 'bg-success-green/10 border-success-green/30 text-success-green'
                    : 'bg-quantum-elevated border-quantum-border text-text-main'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {sug.type === 'danger' ? (
                    <AlertCircle className="w-4 h-4 text-danger-red" />
                  ) : sug.type === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-success-green" />
                  )}
                </div>
                <div className="flex-1 font-medium">{sug.text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* BLOCO 7 — FERRAMENTAS EXTERNAS */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-gold-amber" />
            <h3 className="text-sm font-mono uppercase tracking-wider text-gold-amber font-bold">
              5. Ferramentas Externas de Tráfego e Comportamento
            </h3>
          </div>

          <div className="p-3 bg-overlay-soft border border-quantum-border rounded-xl text-xs text-text-muted flex items-center gap-2">
            <Info className="w-4 h-4 text-neon-cyan shrink-0" />
            <span>Dados do GA4 e Clarity serão integrados em breve. Por enquanto, abra os painéis externos:</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* GA4 */}
            <a
              href={GA4_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-quantum-card border border-quantum-border hover:border-gold-amber/50 rounded-3xl p-6 transition-all shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-gold-amber/15 border border-gold-amber/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-gold-amber" />
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-gold-amber transition-colors" />
              </div>
              <h3 className="text-base font-display font-bold text-text-main mb-1">Google Analytics (GA4)</h3>
              <p className="text-xs text-text-muted leading-relaxed mb-3">
                Acessos, canais de origem do tráfego (Instagram, Google, direto), tempo de engajamento e páginas visitadas.
              </p>
              <span className="text-[11px] font-bold text-gold-amber group-hover:underline">
                Abrir painel completo do GA4 →
              </span>
            </a>

            {/* Clarity */}
            <a
              href={CLARITY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-quantum-card border border-quantum-border hover:border-neon-cyan/50 rounded-3xl p-6 transition-all shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-neon-cyan/15 border border-neon-cyan/30 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-neon-cyan" />
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-neon-cyan transition-colors" />
              </div>
              <h3 className="text-base font-display font-bold text-text-main mb-1">Microsoft Clarity</h3>
              <p className="text-xs text-text-muted leading-relaxed mb-3">
                Mapas de calor (heatmap), gravações de navegação dos alunos, detecção de cliques mortos e desistências.
              </p>
              <span className="text-[11px] font-bold text-neon-cyan group-hover:underline">
                Abrir painel completo do Clarity →
              </span>
            </a>
          </div>
        </div>

        {/* Rodapé Interno */}
        <div className="text-center text-xs text-text-muted pt-8 border-t border-quantum-border">
          <p>Egrégora Lotus — Painel Estratégico Exclusivo para Administradores Master</p>
          <p className="mt-1 opacity-70">Recarregue a página a qualquer momento para atualizar as métricas do Firestore.</p>
        </div>
      </div>

      {/* MODAL CLICÁVEL PARA INATIVOS (7d ou 30d) USANDO PORTAL */}
      {activeModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
            onClick={() => setActiveModal(null)}
          >
            <div
              className="bg-quantum-card border border-quantum-border rounded-3xl w-full max-w-2xl max-h-[85vh] p-6 shadow-2xl flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-quantum-border pb-4 mb-4 shrink-0">
                <div>
                  <h3 className="text-base font-display font-bold text-text-main flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 ${
                        activeModal === 'inativos30' ? 'text-danger-red' : 'text-amber-400'
                      }`}
                    />
                    <span>
                      {activeModal === 'inativos30'
                        ? `Alunos Inativos há 30+ dias (${metrics.inativos30.length})`
                        : `Alunos Inativos há 7+ dias (${metrics.inativos7.length})`}
                    </span>
                  </h3>
                  <p className="text-xs text-text-muted">
                    {activeModal === 'inativos30'
                      ? 'Risco iminente de cancelamento. Envie mensagem direta no WhatsApp.'
                      : 'Alunos sem check-in ou login há mais de 1 semana.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="p-1.5 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main transition-colors cursor-pointer"
                  title="Fechar"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Input de Busca */}
              <div className="relative mb-4 shrink-0">
                <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filtrar por nome, e-mail ou telefone..."
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  className="w-full bg-quantum-elevated border border-quantum-border rounded-xl pl-9 pr-3 py-2 text-xs text-text-main placeholder-text-muted focus:outline-none focus:border-gold-amber transition-colors"
                />
              </div>

              {/* Lista com Scroll */}
              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {modalStudents.length === 0 ? (
                  <div className="text-center py-8 text-xs text-text-muted">
                    Nenhum aluno encontrado nesta listagem.
                  </div>
                ) : (
                  modalStudents.map((student) => (
                    <div
                      key={student.id}
                      className="p-3 bg-quantum-bg border border-quantum-border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-quantum-border/80 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-text-main truncate">{student.displayName}</div>
                        <div className="text-xs text-text-muted truncate">{student.email}</div>
                        <div className="flex items-center gap-3 text-[11px] text-text-muted mt-1 font-mono">
                          <span>
                            Inativo:{' '}
                            <strong
                              className={
                                student.daysInactive >= 30 ? 'text-danger-red' : 'text-amber-400'
                              }
                            >
                              {student.daysInactive >= 900 ? 'Nunca logou' : `${student.daysInactive} dias`}
                            </strong>
                          </span>
                          <span>•</span>
                          <span>Coerência: <strong className="text-neon-cyan">{student.avgCoherence}%</strong></span>
                          {student.phone && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-text-muted" />
                                {student.phone}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <a
                        href={getWhatsAppUrl(student.phone, student.displayName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 bg-success-green/20 hover:bg-success-green/30 text-success-green border border-success-green/40 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm active:scale-95 whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Chamar WhatsApp</span>
                      </a>
                    </div>
                  ))
                )}
              </div>

              {/* Modal Footer */}
              <div className="pt-4 border-t border-quantum-border mt-4 flex items-center justify-between text-xs text-text-muted shrink-0">
                <span>Total exibido: {modalStudents.length} alunos</span>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main rounded-xl font-bold transition-colors cursor-pointer border border-quantum-border"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
