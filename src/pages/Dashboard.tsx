import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Target, Activity } from 'lucide-react';
import { QuantumOrb } from '../components/QuantumOrb';
import { useAppContext } from '../context/AppContext';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import MissionsPanel from '../components/MissionsPanel';
import { calculateQuantumLevel } from '../lib/utils';
import { InactivityAlert } from '../components/InactivityAlert';
import { PersonaTransitionChart } from '../components/PersonaTransitionChart';
import CollectiveFieldWidget from '../components/CollectiveFieldWidget';
import LifeWheel from '../components/LifeWheel';
import { JourneyFunnel } from '../components/JourneyFunnel';

export default function Dashboard() {
  const { state } = useAppContext();
  const navigate = useNavigate();

  // Prepare data for the chart
  const chartData = state.checkIns.slice(-14).map(c => ({
    date: format(parseISO(c.date), "dd MMM", { locale: ptBR }),
    coerencia: c.coherence,
  }));

  const hasConfiguredIdentity = !!state.personaA.narrative && !!state.personaB.narrative;
  const recentCheckIns = state.checkIns.slice(-7);
  const avgCoherence = recentCheckIns.length > 0 
    ? recentCheckIns.reduce((acc, curr) => acc + curr.coherence, 0) / recentCheckIns.length
    : 0;

  const lastCheckIn = state.checkIns[state.checkIns.length - 1];
  
  // Calculate level
  const { level, currentXP, nextLevelXP, title } = calculateQuantumLevel(state.checkIns.length, state.timeline.length);

  return (
    <div className="relative animate-in fade-in duration-500 min-h-[calc(100vh-8rem)] flex flex-col space-y-6">
      {/* Background Atmospheric Effects from Bento Grid */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40 z-[-1]">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--color-violet-purple)] rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-neon-cyan)] rounded-full blur-[120px] opacity-20"></div>
      </div>

      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2">Seu Campo</h1>
          <p className="text-text-muted">Acompanhe seu alinhamento vibracional e salto quântico.</p>
        </div>
        <div className="bg-quantum-border/50 border border-quantum-border rounded-2xl p-4 flex flex-col items-end min-w-[200px]">
          <div className="text-[10px] uppercase tracking-widest text-[var(--color-gold-amber)] font-bold mb-1">Nível {level}: {title}</div>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mt-1 mb-1">
            <div className="bg-gradient-to-r from-[var(--color-gold-amber)] to-[var(--color-violet-purple)] h-full" style={{ width: `${(currentXP / nextLevelXP) * 100}%` }}></div>
          </div>
          <div className="text-xs text-text-muted/60">{currentXP} / {nextLevelXP} XP</div>
        </div>
      </header>

      {/* Inactivity Alert Banner */}
      <InactivityAlert />

      {/* Real-Time Collective Field & Egregora Counter */}
      <CollectiveFieldWidget />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-3 gap-4 flex-1">
        
        {/* Header: Identity Transition (Quick Identity Status) */}
        <div className="md:col-span-2 lg:col-span-3 bg-quantum-border/50 border border-quantum-border rounded-3xl p-6 backdrop-blur-xl flex flex-col justify-center">
          {hasConfiguredIdentity ? (
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center w-full">
                <div className="flex flex-col text-center md:text-left flex-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold-amber)] font-bold mb-1">Identidade Atual (Persona A)</span>
                  <h1 className="text-lg md:text-xl font-light italic tracking-tight uppercase line-clamp-1">{state.personaA.narrative}</h1>
                </div>
                <div className="text-2xl opacity-30 hidden md:block">→</div>
                <div className="flex flex-col text-center md:text-left flex-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-violet-purple)] font-bold mb-1">Identidade Alvo (Persona B)</span>
                  <h1 className="text-lg md:text-xl font-bold tracking-tight uppercase text-white shadow-emerald-500/50 line-clamp-1">{state.personaB.narrative}</h1>
                </div>
              </div>
              <div className="text-right shrink-0">
                <button onClick={() => navigate('/app/modulo-2')} className="text-sm text-[var(--color-neon-cyan)] hover:text-white transition-colors flex items-center gap-1">
                  Editar <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-text-muted text-sm">Você ainda não configurou suas identidades.</p>
              <button 
                onClick={() => navigate('/app/modulo-2')}
                className="px-6 py-2 bg-[var(--color-neon-cyan)]/20 text-[var(--color-neon-cyan)] hover:bg-[var(--color-neon-cyan)]/30 rounded-full transition-colors text-xs uppercase tracking-widest font-bold border border-[var(--color-neon-cyan)]/30"
              >
                Mapear Identidade
              </button>
            </div>
          )}
        </div>

        {/* Quantum Frequency Pulse */}
        <div className="bg-gradient-to-br from-[var(--color-quantum-border)]/40 to-[var(--color-quantum-bg)]/80 border border-[var(--color-neon-cyan)]/30 rounded-3xl p-6 flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-widest text-[var(--color-gold-amber)]">Frequência de Salto</div>
          <div className="text-5xl font-mono font-bold tracking-tighter text-[var(--color-neon-cyan)]">
            {Math.round(avgCoherence)}<span className="text-xl">%</span>
          </div>
          <div className="h-12 flex items-end gap-1 mt-4">
            <div className="w-full h-2 bg-[var(--color-neon-cyan)]/20 rounded-full"></div>
            <div className="w-full h-6 bg-[var(--color-neon-cyan)]/40 rounded-full"></div>
            <div className="w-full h-8 bg-[var(--color-neon-cyan)]/60 rounded-full"></div>
            <div className="w-full h-10 bg-[var(--color-neon-cyan)]/80 rounded-full"></div>
            <div className="w-full h-3 bg-[var(--color-neon-cyan)]/30 rounded-full"></div>
          </div>
        </div>

        {/* P+C+S Equation Dashboard */}
        <div className="md:col-span-1 lg:row-span-2 grid grid-rows-3 gap-4">
          {/* Thought (P) */}
          <div className="bg-quantum-border/50 border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-gold-amber)] shadow-[0_0_8px_var(--color-gold-amber)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Pensamento (P)</span>
            </div>
            <div className="text-sm italic text-[var(--color-gold-amber)] line-clamp-2">
              {lastCheckIn ? `Score atual: ${lastCheckIn.scoreP}/10` : 'Faça um check-in para registrar seus pensamentos.'}
            </div>
          </div>

          {/* Behavior (C) */}
          <div className="bg-quantum-border/50 border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-violet-purple)] shadow-[0_0_8px_var(--color-violet-purple)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Comportamento (C)</span>
            </div>
            <div className="text-sm text-[var(--color-violet-purple)] uppercase font-semibold line-clamp-2">
              {lastCheckIn?.decision || 'Manifestação Pendente'}
            </div>
          </div>
          {/* Feeling (S) */}
          <div className="bg-quantum-border/50 border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-[var(--color-neon-cyan)] shadow-[0_0_8px_var(--color-neon-cyan)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Sentimento (S)</span>
            </div>
            <div className="text-sm font-bold text-[var(--color-neon-cyan)] line-clamp-2">
              {lastCheckIn ? `Score atual: ${lastCheckIn.scoreS}/10` : 'Aguardando Sincronia'}
            </div>
          </div>
        </div>

        {/* Central Quantum Field Visual */}
        <div className="md:col-span-2 lg:col-span-2 lg:row-span-2 relative bg-black border border-quantum-border rounded-[40px] overflow-hidden flex flex-col items-center justify-center p-8 group min-h-[300px]">
          <div className="absolute inset-0 flex items-center justify-center opacity-40">
            <div className="w-[300px] h-[300px] border border-[var(--color-gold-amber)]/30 rounded-full animate-pulse"></div>
            <div className="absolute w-[200px] h-[200px] border border-[var(--color-violet-purple)]/30 rounded-full rotate-45"></div>
            <div className="absolute w-[100px] h-[100px] border border-quantum-border rounded-full"></div>
          </div>
          <div className="relative z-10 flex flex-col items-center w-full">
            <QuantumOrb className="mb-6 transform group-hover:scale-105 transition-transform duration-700" />
            <div className="text-[11px] uppercase tracking-[0.4em] text-text-muted/60 mb-4 text-center">Campo de Infinitas Possibilidades</div>
            <div className="text-3xl md:text-4xl font-bold tracking-tighter mb-6 bg-gradient-to-r from-[var(--color-neon-cyan)] via-white to-[var(--color-violet-purple)] bg-clip-text text-transparent text-center">SALTO QUÂNTICO</div>
            <button 
              onClick={() => navigate('/app/checkin')}
              className="px-6 py-2 rounded-full bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)] text-xs font-bold uppercase tracking-widest hover:bg-[var(--color-gold-amber)] transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              Ativar Salto
            </button>
          </div>
        </div>

        {/* Coherence Chart (Replaces Wisdom Sidebar to preserve functionality) */}
        <div className="md:col-span-1 lg:row-span-2 bg-quantum-border/50 border border-quantum-border rounded-3xl p-6 flex flex-col">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--color-neon-cyan)] mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Histórico de Coerência
          </div>
          <div className="flex-1 min-h-[150px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCoerencia" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-neon-cyan)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-neon-cyan)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--color-text-muted)" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--color-quantum-card)', borderColor: 'var(--color-quantum-border)', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ color: 'var(--color-neon-cyan)' }}
                  />
                  <Area type="monotone" dataKey="coerencia" stroke="var(--color-neon-cyan)" strokeWidth={2} fillOpacity={1} fill="url(#colorCoerencia)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted/60 text-xs text-center border border-dashed border-quantum-border rounded-2xl p-4">
                Nenhum dado registrado. Faça um check-in para gerar gráficos.
              </div>
            )}
          </div>
          <div className="mt-auto pt-6">
            <div className="p-3 bg-amber-400/10 border border-amber-400/20 rounded-xl">
              <span className="text-[10px] font-bold text-amber-200 block mb-1">CONSELHO QUÂNTICO</span>
              <p className="text-[11px] italic text-amber-100/80">"P+C+S = Estado de Ser Vibracional. Alinhando a identidade energética."</p>
            </div>
          </div>
        </div>

        {/* Journey Funnel */}
        <div className="md:col-span-2 lg:col-span-4 mt-2">
          <JourneyFunnel />
        </div>

        {/* Life Wheel Bonus */}
        <div className="md:col-span-2 lg:col-span-4 mt-2">
          <LifeWheel />
        </div>

        {/* Temporal Persona Transition Chart */}
        <div className="md:col-span-2 lg:col-span-4 mt-2">
          <PersonaTransitionChart checkIns={state.checkIns} />
        </div>

      </div>
    </div>
  );
}
