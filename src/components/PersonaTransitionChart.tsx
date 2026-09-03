import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { CheckIn } from '../types';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { TrendingUp, AlertTriangle, Sparkles, Activity } from 'lucide-react';
import { calculatePersonaBAlignment, calculateInactivityMetrics } from '../lib/quantumDecay';

interface PersonaTransitionChartProps {
  checkIns: CheckIn[];
  lastActivityDate?: string | null;
  title?: string;
  subtitle?: string;
}

export const PersonaTransitionChart: React.FC<PersonaTransitionChartProps> = ({
  checkIns,
  lastActivityDate,
  title = "Gráfico Temporal de Transição de Persona (Persona A ➔ Persona B)",
  subtitle = "Evolução da coerência quântica e alinhamento com a nova realidade",
}) => {
  const inactivity = calculateInactivityMetrics(lastActivityDate, 0);

  // Build sequential timeline data from check-ins
  const sortedCheckIns = [...checkIns].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Prepare chart data points
  let cumulativeCount = 0;
  let runningSumCoherence = 0;

  const chartData = sortedCheckIns.map((c, index) => {
    cumulativeCount++;
    runningSumCoherence += c.coherence;
    const runningAvg = Math.round(runningSumCoherence / cumulativeCount);
    const alignment = calculatePersonaBAlignment(cumulativeCount, c.coherence, 0);

    return {
      id: c.id,
      dateFormatted: format(parseISO(c.date), 'dd/MM', { locale: ptBR }),
      coherence: c.coherence,
      runningAvg,
      personaBAlignment: alignment,
    };
  });

  // If inactive, append an "Inactivity Decay Point" to demonstrate temporal drop
  if (inactivity.daysInactive >= 2 && chartData.length > 0) {
    const lastPoint = chartData[chartData.length - 1];
    const decayedCoherence = Math.max(10, Math.round(lastPoint.coherence - inactivity.decayPercent));
    const decayedAlignment = Math.max(5, Math.round(lastPoint.personaBAlignment - inactivity.decayPercent));

    chartData.push({
      id: 'inactivity-decay',
      dateFormatted: 'Hoje (Inativo)',
      coherence: decayedCoherence,
      runningAvg: decayedCoherence,
      personaBAlignment: decayedAlignment,
    });
  }

  // Latest status
  const currentAlignment = chartData.length > 0 ? chartData[chartData.length - 1].personaBAlignment : 0;
  const currentCoherence = chartData.length > 0 ? chartData[chartData.length - 1].coherence : 0;

  return (
    <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-6 space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h4 className="text-base font-display font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-neon-cyan" />
            <span>{title}</span>
          </h4>
          <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
        </div>

        {/* Current Metrics Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-xl text-xs flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-neon-cyan" />
            <span className="text-text-muted">Alinhamento Persona B:</span>
            <strong className="text-neon-cyan font-mono">{currentAlignment}%</strong>
          </div>

          {inactivity.hasInactivityAlert && (
            <div className="bg-amber-500/15 border border-amber-500/40 px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 text-amber-300 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Inativo há {inactivity.daysInactive}d (-{inactivity.decayPercent}%)</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart Canvas */}
      {chartData.length === 0 ? (
        <div className="py-12 text-center text-xs text-text-muted bg-black/20 rounded-2xl border border-white/5 space-y-2">
          <Activity className="w-6 h-6 text-white/30 mx-auto" />
          <p>Nenhum check-in diário registrado ainda.</p>
          <p className="text-[11px] text-white/40">Realize seus check-ins no Diário Frequencial para alimentar o gráfico de transição para a Persona B.</p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAlignment" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#bc13fe" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="colorCoherence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#bc13fe" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="dateFormatted" stroke="#ffffff40" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="#ffffff40" fontSize={11} tickLine={false} unit="%" />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-black/90 border border-quantum-border p-3 rounded-xl text-xs space-y-1 shadow-xl">
                        <p className="font-bold text-white border-b border-white/10 pb-1 mb-1">{data.dateFormatted}</p>
                        <p className="text-neon-cyan">
                          ⚡ Alinhamento Persona B: <strong>{data.personaBAlignment}%</strong>
                        </p>
                        <p className="text-violet-300">
                          📊 Coerência Diária: <strong>{data.coherence}%</strong>
                        </p>
                        {data.id === 'inactivity-decay' && (
                          <p className="text-amber-400 font-bold text-[10px] mt-1 pt-1 border-t border-amber-500/30">
                            ⚠️ Perda frequencial por inatividade
                          </p>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Threshold Zones */}
              <ReferenceLine y={35} stroke="#ef444460" strokeDasharray="3 3" label={{ value: 'Persona A (Apego)', fill: '#ef444490', fontSize: 10, position: 'insideBottomLeft' }} />
              <ReferenceLine y={70} stroke="#10b98160" strokeDasharray="3 3" label={{ value: 'Persona B (Ancorada)', fill: '#10b98190', fontSize: 10, position: 'insideTopLeft' }} />

              <Area
                type="monotone"
                dataKey="personaBAlignment"
                name="Alinhamento Persona B"
                stroke="#00f2ff"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorAlignment)"
              />
              <Area
                type="monotone"
                dataKey="coherence"
                name="Coerência Diária"
                stroke="#bc13fe"
                strokeWidth={1.5}
                fillOpacity={0.3}
                fill="url(#colorCoherence)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend & Zone Explanation */}
      <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] border-t border-white/5 text-center">
        <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300">
          <strong className="block font-bold">0% - 35%</strong>
          <span>Persona A (Apego/Velho Eu)</span>
        </div>
        <div className="p-2 bg-violet-500/10 border border-violet-500/20 rounded-xl text-violet-300">
          <strong className="block font-bold">35% - 70%</strong>
          <span>Salto / Transição Frequencial</span>
        </div>
        <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-300">
          <strong className="block font-bold">70% - 100%</strong>
          <span>Persona B (Ancoragem Expandida)</span>
        </div>
      </div>
    </div>
  );
};
