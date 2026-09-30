import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot, setDoc, increment, collection, query, where, getCountFromServer } from 'firebase/firestore';
import { useAppContext } from '../context/AppContext';
import { 
  Users, 
  Sparkles, 
  Radio, 
  HeartHandshake, 
  Play, 
  X, 
  Clock, 
  Globe, 
  Zap, 
  CheckCircle2 
} from 'lucide-react';

interface Props {
  embedded?: boolean;
}

export default function CollectiveFieldWidget({ embedded = false }: Props) {
  const { user, state } = useAppContext();
  const [totalActiveCount, setTotalActiveCount] = useState<number>(0);
  const [onlineNowCount, setOnlineNowCount] = useState<number>(12);
  const [isSyncMeditationOpen, setIsSyncMeditationOpen] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(600); // 10 minutes
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [hasCompletedSession, setHasCompletedSession] = useState(false);

  // Fetch real counts from Firestore
  useEffect(() => {
    if (!db) return;
    
    // Sync active count from cached stats
    const unsub = onSnapshot(doc(db, 'app_config', 'stats'), (snap) => {
      const data = snap.data();
      if (data?.almasAtivas) setTotalActiveCount(data.almasAtivas);
    });

    const fetchOnline = async () => {
      try {
        const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        const qOnline = query(
          collection(db, 'users'),
          where('status_assinatura', '==', 'ativo'),
          where('lastSeen', '>', fiveMinAgo)
        );
        const snapOnline = await getCountFromServer(qOnline);
        setOnlineNowCount(Math.max(snapOnline.data().count, 1));
      } catch (e) {
        console.warn("Error fetching online counts:", e);
      }
    };

    fetchOnline();
    const interval = setInterval(fetchOnline, 60000); // every 1 min
    return () => {
      unsub();
      clearInterval(interval);
    };
  }, []);

  // Session timer countdown
  useEffect(() => {
    if (!isSessionActive) return;

    const interval = setInterval(() => {
      setSessionSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsSessionActive(false);
          setHasCompletedSession(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSessionActive]);

  const startCollectiveMeditation = () => {
    setIsSyncMeditationOpen(true);
    setIsSessionActive(true);
    setSessionSeconds(600);
    setHasCompletedSession(false);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 space-y-4 relative overflow-hidden shadow-2xl">
      {/* Background Animated Particle Pulse */}
      <div className="absolute top-1/2 -right-12 -translate-y-1/2 w-48 h-48 bg-gold-amber/10 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Header & Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gold-amber/10 border border-gold-amber/30 flex items-center justify-center relative">
            <Globe className="w-6 h-6 text-gold-amber animate-pulse" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-terracotta rounded-full border-2 border-quantum-card animate-ping" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base md:text-lg font-bold text-text-main">Campo Coletivo em Tempo Real</h3>
              <span className="text-[10px] bg-terracotta/20 text-terracotta border border-terracotta/40 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                Sintonizado
              </span>
            </div>
            <p className="text-xs text-text-muted">
              Massa Crítica de Coerência: Conectados agora sustentando o salto de frequência.
            </p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={startCollectiveMeditation}
          className="px-5 py-2.5 bg-gold-amber hover:opacity-90 text-quantum-bg font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-gold-amber/20 transition-all cursor-pointer transform active:scale-95"
        >
          <HeartHandshake className="w-4 h-4 text-quantum-bg" />
          <span>Meditar em Egrégora</span>
        </button>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-quantum-border relative z-10">
        <div className="bg-quantum-elevated/70 border border-quantum-border rounded-2xl p-3 flex flex-col items-center justify-center text-center min-h-[90px]">
          <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold mb-0.5">Almas na Egrégora</span>
          <div className="text-3xl md:text-4xl font-display font-bold text-gold-amber flex items-center gap-1.5">
            <Users className="w-5 h-5 text-gold-amber" />
            <span>{totalActiveCount}</span>
          </div>
          <span className="text-[9px] text-text-muted mt-0.5">Total de assinantes ativos</span>
        </div>

        <div className="bg-quantum-elevated/70 border border-quantum-border rounded-2xl p-3 flex flex-col items-center justify-center text-center min-h-[90px]">
          <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold mb-0.5">Conectadas Agora</span>
          <div className="text-3xl md:text-4xl font-display font-bold text-success-green flex items-center gap-1.5">
            <Radio className="w-5 h-5 text-success-green animate-pulse" />
            <span>{onlineNowCount}</span>
          </div>
          <span className="text-[9px] text-success-green mt-0.5">Online nos últimos 5 min</span>
        </div>

        <div className="bg-quantum-elevated/70 border border-quantum-border rounded-2xl p-3 flex flex-col items-center justify-center text-center min-h-[90px]">
          <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold mb-0.5">Coerência Global</span>
          <div className="text-3xl md:text-4xl font-display font-bold text-text-main flex items-center gap-1.5">
            <Zap className="w-5 h-5 text-cyan-soft" />
            <span>88.4%</span>
          </div>
          <span className="text-[9px] text-text-muted mt-0.5">Frequência Unificada</span>
        </div>

        <div className="bg-quantum-elevated/70 border border-quantum-border rounded-2xl p-3 flex flex-col items-center justify-center text-center col-span-2 sm:col-span-1 min-h-[90px]">
          <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold mb-0.5">Intenção Coletiva</span>
          <div className="text-xs font-bold text-gold-amber truncate max-w-full">
            "Abundância & Despertar"
          </div>
          <span className="text-[9px] text-gold-amber/80 mt-0.5">Almas agora: {onlineNowCount}</span>
        </div>
      </div>

      {/* Synchronized Meditation Modal */}
      {isSyncMeditationOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 text-center relative shadow-2xl animate-in zoom-in-95">
            <button
              onClick={() => setIsSyncMeditationOpen(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Pulsing Egrégora Orb */}
            <div className="relative flex items-center justify-center my-4">
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-cyan-500 via-purple-500 to-amber-400 animate-pulse flex items-center justify-center shadow-2xl shadow-cyan-500/50">
                <Sparkles className="w-12 h-12 text-white animate-spin" style={{ animationDuration: '8s' }} />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-display font-bold text-white mb-1">
                Sintonia Coletiva em Egrégora
              </h3>
              <p className="text-xs text-text-muted">
                Você está em ressonância com <strong>{onlineNowCount} {onlineNowCount === 1 ? 'praticante' : 'praticantes'}</strong> ao redor do mundo.
              </p>
            </div>

            {hasCompletedSession ? (
              <div className="bg-emerald-500/20 border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-emerald-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-sm">Sintonia Ancorada com Sucesso!</h4>
                <p className="text-xs">Sua frequência elevou a ressonância do Campo Unificado hoje.</p>
              </div>
            ) : (
              <div className="bg-black/50 p-4 rounded-2xl border border-white/10 space-y-2">
                <div className="text-4xl font-mono font-bold text-[var(--color-gold-amber)] tracking-wider">
                  {formatTimer(sessionSeconds)}
                </div>
                <p className="text-[11px] text-white/70 italic">
                  "Respire profundamente. Sinta a presença do campo coletivo sustentando sua transformação."
                </p>
              </div>
            )}

            <button
              onClick={() => setIsSyncMeditationOpen(false)}
              className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              {hasCompletedSession ? 'Concluir & Voltar ao Painel' : 'Permanecer em Silêncio'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
