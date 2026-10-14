import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { ArrowLeft, Users, TrendingUp, Activity, BarChart3, AlertTriangle, ExternalLink, Eye, MapPin, Smartphone, Heart, Zap } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

interface ResumoData {
  totalAlunos: number;
  alunosAtivos: number;
  alunosInativos: number;
  mediaCoerencia: number;
  ultimaAtualizacao: string;
}

export default function AdminDados() {
  const { isMasterAdmin } = useAppContext();
  const [resumo, setResumo] = useState<ResumoData | null>(null);
  const [loading, setLoading] = useState(true);

  const GA4_LINK = 'https://analytics.google.com/analytics/web/#/a410115643p556663951/reports/reportinghub';
  const CLARITY_LINK = 'https://clarity.microsoft.com/projects/view/ytgwgrcluo/dashboard';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));

        let totalAlunos = 0;
        let alunosAtivos = 0;
        let alunosInativos = 0;
        let somaCoerencia = 0;
        let countCoerencia = 0;

        const agora = new Date();
        const seteDias = 7 * 24 * 60 * 60 * 1000;

        usersSnap.forEach((docSnap) => {
          const data = docSnap.data();
          // Ignora visitantes anônimos
          if (data.isAnonymous || data.isEmailFallbackGuest) return;

          totalAlunos++;

          const statusAssinatura = (data.status_assinatura || '').toLowerCase();
          if (statusAssinatura === 'ativo') {
            alunosAtivos++;
          }

          // Verifica inatividade
          const lastLogin = data.lastLoginAt?.seconds
            ? data.lastLoginAt.seconds * 1000
            : (data.lastLoginAt ? new Date(data.lastLoginAt).getTime() : 0);

          if (lastLogin > 0 && (agora.getTime() - lastLogin) > seteDias) {
            alunosInativos++;
          }

          if (typeof data.avgCoherence === 'number' && data.avgCoherence > 0) {
            somaCoerencia += data.avgCoherence;
            countCoerencia++;
          }
        });

        setResumo({
          totalAlunos,
          alunosAtivos,
          alunosInativos,
          mediaCoerencia: countCoerencia > 0 ? Math.round(somaCoerencia / countCoerencia) : 0,
          ultimaAtualizacao: new Date().toLocaleString('pt-BR'),
        });
      } catch (err) {
        console.error('[AdminDados] Erro ao carregar dados:', err);
      } finally {
        setLoading(false);
      }
    };

    if (isMasterAdmin) {
      fetchData();
    }
  }, [isMasterAdmin]);

  if (!isMasterAdmin) {
    return (
      <div className="min-h-screen bg-quantum-bg flex items-center justify-center p-6 text-center">
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-8 max-w-md">
          <AlertTriangle className="w-10 h-10 text-danger-red mx-auto mb-4" />
          <h1 className="text-lg font-display font-bold text-text-main mb-2">Acesso Restrito</h1>
          <p className="text-sm text-text-muted">Esta página é exclusiva para administradores master.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-quantum-bg text-text-main">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            to="/app/admin"
            className="p-2 rounded-xl bg-quantum-card border border-quantum-border hover:bg-quantum-elevated transition-colors"
            title="Voltar"
          >
            <ArrowLeft className="w-5 h-5 text-gold-amber" />
          </Link>
          <LotusLogo size="sm" />
          <div className="flex-1">
            <h1 className="text-2xl font-display font-bold text-text-main">Painel de Dados</h1>
            <p className="text-xs text-text-muted">Visão geral do Egrégora Lotus — Dados e métricas</p>
          </div>
          <span className="text-[11px] text-text-muted font-mono hidden sm:block">
            Atualizado em: {resumo?.ultimaAtualizacao || '...'}
          </span>
        </div>

        {/* Seção 1 — Resumo do Firestore */}
        <div className="mb-8">
          <h2 className="text-sm font-mono uppercase tracking-wider text-gold-amber font-bold mb-4 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Resumo da Plataforma
          </h2>

          {loading ? (
            <div className="bg-quantum-card border border-quantum-border rounded-3xl p-8 text-center text-sm text-text-muted animate-pulse">
              Carregando dados...
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-text-muted text-[11px] font-mono uppercase tracking-wider">
                  <Users className="w-4 h-4 text-gold-amber" />
                  Total de Alunos
                </div>
                <div className="text-3xl font-display font-bold text-text-main">{resumo?.totalAlunos ?? 0}</div>
                <div className="text-[11px] text-text-muted">Cadastrados na plataforma</div>
              </div>

              <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-text-muted text-[11px] font-mono uppercase tracking-wider">
                  <Activity className="w-4 h-4 text-success-green" />
                  Assinaturas Ativas
                </div>
                <div className="text-3xl font-display font-bold text-success-green">{resumo?.alunosAtivos ?? 0}</div>
                <div className="text-[11px] text-text-muted">Status: ativo</div>
              </div>

              <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-text-muted text-[11px] font-mono uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  Inativos há 7+ dias
                </div>
                <div className="text-3xl font-display font-bold text-amber-400">{resumo?.alunosInativos ?? 0}</div>
                <div className="text-[11px] text-text-muted">Requerem atenção</div>
              </div>

              <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-text-muted text-[11px] font-mono uppercase tracking-wider">
                  <Heart className="w-4 h-4 text-neon-cyan" />
                  Coerência Média
                </div>
                <div className="text-3xl font-display font-bold text-neon-cyan">{resumo?.mediaCoerencia ?? 0}%</div>
                <div className="text-[11px] text-text-muted">Média geral</div>
              </div>
            </div>
          )}
        </div>

        {/* Seção 2 — Ferramentas externas (GA4 + Clarity dentro do painel) */}
        <div className="mb-8">
          <h2 className="text-sm font-mono uppercase tracking-wider text-gold-amber font-bold mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Análise de Tráfego e Comportamento
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* GA4 */}
            <a
              href={GA4_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-quantum-card border border-quantum-border hover:border-gold-amber/50 rounded-3xl p-6 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-gold-amber/15 border border-gold-amber/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-gold-amber" />
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-gold-amber transition-colors" />
              </div>
              <h3 className="text-base font-display font-bold text-text-main mb-1">Google Analytics</h3>
              <p className="text-xs text-text-muted leading-relaxed mb-3">
                Acessos, usuários por dispositivo, tempo de sessão, origem do tráfego (Instagram, Google, direto), páginas mais visitadas.
              </p>
              <span className="text-[11px] font-bold text-gold-amber group-hover:underline">
                Abrir painel completo →
              </span>
            </a>

            {/* Clarity */}
            <a
              href={CLARITY_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-quantum-card border border-quantum-border hover:border-neon-cyan/50 rounded-3xl p-6 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-2xl bg-neon-cyan/15 border border-neon-cyan/30 flex items-center justify-center">
                  <Eye className="w-5 h-5 text-neon-cyan" />
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-neon-cyan transition-colors" />
              </div>
              <h3 className="text-base font-display font-bold text-text-main mb-1">Microsoft Clarity</h3>
              <p className="text-xs text-text-muted leading-relaxed mb-3">
                Mapa de calor (onde clicam), gravações de sessão (o que fazem), cliques mortos, rolagem de página.
              </p>
              <span className="text-[11px] font-bold text-neon-cyan group-hover:underline">
                Abrir painel completo →
              </span>
            </a>
          </div>
        </div>

        {/* Seção 3 — Dicas visuais */}
        <div className="mb-8">
          <h2 className="text-sm font-mono uppercase tracking-wider text-gold-amber font-bold mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            O que observar nos painéis
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-gold-amber" />
                <h3 className="text-sm font-bold text-text-main">Origem dos Alunos</h3>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                No <strong className="text-text-main">GA4</strong>, veja de onde vêm: Instagram, Google, links diretos. Se o Instagram está trazendo mais, foque lá.
              </p>
            </div>

            <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Smartphone className="w-4 h-4 text-neon-cyan" />
                <h3 className="text-sm font-bold text-text-main">Celular ou Computador</h3>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                No <strong className="text-text-main">GA4</strong>, veja se os alunos usam mais celular ou PC. Se for celular, priorize a versão mobile.
              </p>
            </div>

            <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="w-4 h-4 text-terracotta" />
                <h3 className="text-sm font-bold text-text-main">Onde Travam</h3>
              </div>
              <p className="text-xs text-text-muted leading-relaxed">
                No <strong className="text-text-main">Clarity</strong>, veja gravações de sessão para identificar onde os alunos desistem ou clicam em coisas não-clicáveis.
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="text-center text-xs text-text-muted mt-12 pt-8 border-t border-quantum-border">
          <p>Painel interno — Exclusivo para administradores master</p>
          <p className="mt-1">Atualize esta página para recarregar os dados mais recentes</p>
        </div>
      </div>
    </div>
  );
}
