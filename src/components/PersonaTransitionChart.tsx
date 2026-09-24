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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-quantum-border pb-4">
        <div>
          <h4 className="text-base font-display font-bold text-text-main flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-soft" />
            <span>{title}</span>
          </h4>
          <p className="text-xs text-text-muted mt-0.5">{subtitle}</p>
        </div>

        {/* Current Metrics Pills */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-cyan-soft/10 border border-cyan-soft/30 px-3 py-1 rounded-xl text-xs flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-soft" />
            <span className="text-text-muted">Alinhamento Persona B:</span>
            <strong className="text-cyan-soft font-mono">{currentAlignment}%</strong>
          </div>

          {inactivity.hasInactivityAlert && (
            <div className="bg-gold-amber/15 border border-gold-amber/40 px-3 py-1 rounded-xl text-xs flex items-center gap-1.5 text-gold-amber animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 text-gold-amber" />
              <span>Inativo há {inactivity.daysInactive}d (-{inactivity.decayPercent}%)</span>
            </div>
          )}
        </div>
      </div>

      {/* Chart Canvas */}
      {chartData.length === 0 ? (
        <div className="py-12 text-center text-xs text-text-muted bg-overlay-soft rounded-2xl border border-quantum-border space-y-2">
          <Activity className="w-6 h-6 text-text-muted mx-auto" />
          <p>Nenhum check-in diário registrado ainda.</p>
          <p className="text-[11px] text-text-muted">Realize seus check-ins no Diário Frequencial para alimentar o gráfico de transição para a Persona B.</p>
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAlignment" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-cyan-soft)" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="var(--color-terracotta)" stopOpacity={0.05} />
                </linearGradient>
                <linearGradient id="colorCoherence" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-terracotta)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="var(--color-terracotta)" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="dateFormatted" stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke="currentColor" className="text-text-muted/60" fontSize={11} tickLine={false} unit="%" />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-quantum-card border border-quantum-border p-3 rounded-xl text-xs space-y-1 shadow-xl">
                        <p className="font-bold text-text-main border-b border-quantum-border pb-1 mb-1">{data.dateFormatted}</p>
                        <p className="text-cyan-soft">
                          ⚡ Alinhamento Persona B: <strong>{data.personaBAlignment}%</strong>
                        </p>
                        <p className="text-terracotta">
                          📊 Coerência Diária: <strong>{data.coherence}%</strong>
                        </p>
                        {data.id === 'inactivity-decay' && (
                          <p className="text-gold-amber font-bold text-[10px] mt-1 pt-1 border-t border-gold-amber/30">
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
              <ReferenceLine y={35} stroke="var(--color-danger-red)" strokeDasharray="3 3" label={{ value: 'Persona A (Apego)', fill: 'var(--color-danger-red)', fontSize: 10, position: 'insideBottomLeft' }} />
              <ReferenceLine y={70} stroke="var(--color-success-green)" strokeDasharray="3 3" label={{ value: 'Persona B (Ancorada)', fill: 'var(--color-success-green)', fontSize: 10, position: 'insideTopLeft' }} />

              <Area
                type="monotone"
                dataKey="personaBAlignment"
                name="Alinhamento Persona B"
                stroke="var(--color-cyan-soft)"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorAlignment)"
              />
              <Area
                type="monotone"
                dataKey="coherence"
                name="Coerência Diária"
                stroke="var(--color-terracotta)"
                strokeWidth={1.5}
                fillOpacity={0.3}
                fill="url(#colorCoherence)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Legend & Zone Explanation */}
      <div className="grid grid-cols-3 gap-2 pt-2 text-[11px] border-t border-quantum-border text-center">
        <div className="p-2 bg-danger-red/10 border border-danger-red/20 rounded-xl text-danger-red">
          <strong className="block font-bold">0% - 35%</strong>
          <span>Persona A (Apego/Velho Eu)</span>
        </div>
        <div className="p-2 bg-terracotta/10 border border-terracotta/20 rounded-xl text-terracotta">
          <strong className="block font-bold">35% - 70%</strong>
          <span>Salto / Transição Frequencial</span>
        </div>
        <div className="p-2 bg-success-green/10 border border-success-green/20 rounded-xl text-success-green">
          <strong className="block font-bold">70% - 100%</strong>
          <span>Persona B (Ancoragem Expandida)</span>
        </div>
      </div>
    </div>
  );
};
