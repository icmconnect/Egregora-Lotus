import React, { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { calculateInactivityMetrics } from '../lib/quantumDecay';
import { sendInactivityPushNotification } from '../lib/notifications';
import { AlertTriangle, Zap, ArrowRight, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const InactivityAlert: React.FC = () => {
  const { state, userProfile } = useAppContext();
  const navigate = useNavigate();

  // Find last activity date from check-ins or last login
  const lastCheckInDate = state.checkIns.length > 0 ? state.checkIns[state.checkIns.length - 1].date : null;
  const lastActivityDate = lastCheckInDate || userProfile?.lastLoginAt;

  const recentCheckIns = state.checkIns.slice(-7);
  const baseCoherence = recentCheckIns.length > 0
    ? Math.round(recentCheckIns.reduce((acc, c) => acc + c.coherence, 0) / recentCheckIns.length)
    : 0;

  const inactivity = calculateInactivityMetrics(lastActivityDate, baseCoherence);

  // Auto-trigger browser push notification if permitted and inactive
  useEffect(() => {
    if (inactivity.hasInactivityAlert) {
      sendInactivityPushNotification(
        inactivity.daysInactive,
        inactivity.decayPercent,
        inactivity.effectiveCoherence
      );
    }
  }, [inactivity.hasInactivityAlert, inactivity.daysInactive, inactivity.decayPercent, inactivity.effectiveCoherence]);

  if (!inactivity.hasInactivityAlert) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-amber-950/80 via-black/80 to-red-950/80 border border-amber-500/40 p-4 md:p-5 rounded-3xl shadow-xl space-y-3 relative overflow-hidden animate-in fade-in slide-in-from-top duration-500">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0 mt-0.5">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase font-bold tracking-wider text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-md border border-amber-500/30">
                Alerta de Declínio Frequencial
              </span>
              <span className="text-xs text-white/60">({inactivity.daysInactive} dias sem registro)</span>
            </div>

            <h3 className="text-base font-display font-bold text-white">
              Seu Salto Quântico está em retração (-{inactivity.decayPercent}% de Coerência)
            </h3>

            <p className="text-xs text-white/80 leading-relaxed max-w-2xl">
              A inatividade prolongada enfraquece a ancoragem na sua Persona B. Sua coerência ajustada caiu para <strong className="text-amber-300 font-mono">{inactivity.effectiveCoherence}%</strong>. Faça um novo Check-in Frequencial agora para interromper a inércia e recuperar 100% de alinhamento com seu novo campo!
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/checkin')}
          className="w-full md:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/20 cursor-pointer shrink-0"
        >
          <Zap className="w-4 h-4 fill-black" />
          <span>Fazer Check-In Agora</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
