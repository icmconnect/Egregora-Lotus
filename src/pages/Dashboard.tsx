import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { QuantumOrb } from '../components/QuantumOrb';
import { useAppContext } from '../context/AppContext';
import { InactivityAlert } from '../components/InactivityAlert';
import CollectiveFieldWidget from '../components/CollectiveFieldWidget';
import LifeWheel from '../components/LifeWheel';

export default function Dashboard() {
  const { state } = useAppContext();
  const navigate = useNavigate();

  const hasConfiguredIdentity = !!state.personaA.narrative && !!state.personaB.narrative;
  const recentCheckIns = state.checkIns.slice(-7);
  const avgCoherence = recentCheckIns.length > 0 
    ? recentCheckIns.reduce((acc, curr) => acc + curr.coherence, 0) / recentCheckIns.length
    : 0;

  const lastCheckIn = state.checkIns[state.checkIns.length - 1];

  return (
    <div className="relative animate-in fade-in duration-500 min-h-[calc(100vh-8rem)] flex flex-col space-y-6">
      {/* Background Atmospheric Effects from Bento Grid */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40 z-[-1]">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--color-violet-purple)] rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-neon-cyan)] rounded-full blur-[120px] opacity-20"></div>
      </div>

      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-text-main">Seu Campo</h1>
          <p className="text-text-muted">Acompanhe seu alinhamento vibracional e salto quântico.</p>
        </div>
      </header>

      {/* Inactivity Alert Banner */}
      <InactivityAlert />

      {/* Real-Time Collective Field & Egregora Counter */}
      <CollectiveFieldWidget />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1">
        
        {/* Header: Identity Transition (Quick Identity Status) */}
        <div className="md:col-span-2 lg:col-span-3 bg-quantum-card border border-quantum-border rounded-3xl p-6 backdrop-blur-xl flex flex-col justify-center">
          {hasConfiguredIdentity ? (
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center w-full">
                <div className="flex flex-col text-center md:text-left flex-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-gold-amber font-bold mb-1">Identidade Atual (Persona A)</span>
                  <h1 className="text-lg md:text-xl font-light italic tracking-tight uppercase line-clamp-1 text-text-muted">{state.personaA.narrative}</h1>
                </div>
                <div className="text-2xl opacity-30 text-text-muted hidden md:block">→</div>
                <div className="flex flex-col text-center md:text-left flex-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-violet-purple font-bold mb-1">Identidade Alvo (Persona B)</span>
                  <h1 className="text-lg md:text-xl font-bold tracking-tight uppercase text-text-main line-clamp-1">{state.personaB.narrative}</h1>
                </div>
              </div>
              <div className="text-right shrink-0">
                <button onClick={() => navigate('/app/modulo-2')} className="text-sm text-neon-cyan hover:text-text-main transition-colors flex items-center gap-1 cursor-pointer">
                  Editar <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-text-muted text-sm">Você ainda não configurou suas identidades.</p>
              <button 
                onClick={() => navigate('/app/modulo-2')}
                className="px-6 py-2 bg-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/30 rounded-full transition-colors text-xs uppercase tracking-widest font-bold border border-neon-cyan/30 cursor-pointer"
              >
                Mapear Identidade
              </button>
            </div>
          )}
        </div>

        {/* Quantum Frequency Pulse */}
        <div className="bg-quantum-card border border-neon-cyan/30 rounded-3xl p-6 flex flex-col justify-between">
          <div className="text-[10px] uppercase tracking-widest text-gold-amber">Frequência de Salto</div>
          <div className="text-5xl font-mono font-bold tracking-tighter text-neon-cyan">
            {Math.round(avgCoherence)}<span className="text-xl">%</span>
          </div>
          <div className="h-12 flex items-end gap-1 mt-4">
            <div className="w-full h-2 bg-neon-cyan/20 rounded-full"></div>
            <div className="w-full h-6 bg-neon-cyan/40 rounded-full"></div>
            <div className="w-full h-8 bg-neon-cyan/60 rounded-full"></div>
            <div className="w-full h-10 bg-neon-cyan/80 rounded-full"></div>
            <div className="w-full h-3 bg-neon-cyan/30 rounded-full"></div>
          </div>
        </div>

        {/* P+C+S Equation Dashboard */}
        <div className="md:col-span-1 lg:col-span-1 grid grid-rows-3 gap-4">
          {/* Thought (P) */}
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-gold-amber shadow-[0_0_8px_var(--color-gold-amber)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Pensamento (P)</span>
            </div>
            <div className="text-sm italic text-gold-amber line-clamp-2">
              {lastCheckIn ? `Score atual: ${lastCheckIn.scoreP}/10` : 'Faça um check-in para registrar seus pensamentos.'}
            </div>
          </div>

          {/* Behavior (C) */}
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-violet-purple shadow-[0_0_8px_var(--color-violet-purple)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Comportamento (C)</span>
            </div>
            <div className="text-sm text-violet-purple uppercase font-semibold line-clamp-2">
              {lastCheckIn?.decision || 'Manifestação Pendente'}
            </div>
          </div>
          {/* Feeling (S) */}
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 flex flex-col justify-center">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 rounded-full bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]"></div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-text-muted">Sentimento (S)</span>
            </div>
            <div className="text-sm font-bold text-neon-cyan line-clamp-2">
              {lastCheckIn ? `Score atual: ${lastCheckIn.scoreS}/10` : 'Aguardando Sincronia'}
            </div>
          </div>
        </div>

        {/* Central Quantum Field Visual */}
        <div className="md:col-span-2 lg:col-span-3 relative bg-quantum-card border border-quantum-border rounded-[40px] overflow-hidden flex flex-col items-center justify-center p-8 group min-h-[300px]">
          <div className="absolute inset-0 flex items-center justify-center opacity-40">
            <div className="w-[300px] h-[300px] border border-gold-amber/30 rounded-full animate-pulse"></div>
            <div className="absolute w-[200px] h-[200px] border border-violet-purple/30 rounded-full rotate-45"></div>
            <div className="absolute w-[100px] h-[100px] border border-quantum-border rounded-full"></div>
          </div>
          <div className="relative z-10 flex flex-col items-center w-full">
            <QuantumOrb className="mb-6 transform group-hover:scale-105 transition-transform duration-700" />
            <div className="text-[11px] uppercase tracking-[0.4em] text-text-muted mb-4 text-center">Campo de Infinitas Possibilidades</div>
            <div className="text-3xl md:text-4xl font-bold tracking-tighter mb-6 bg-gradient-to-r from-neon-cyan via-violet-purple to-gold-amber bg-clip-text text-transparent text-center font-display">SALTO QUÂNTICO</div>
            <button 
              onClick={() => navigate('/app/checkin')}
              className="px-6 py-2 rounded-full bg-neon-cyan text-quantum-bg text-xs font-bold uppercase tracking-widest hover:bg-gold-amber transition-all shadow-md cursor-pointer"
            >
              Ativar Salto
            </button>
          </div>
        </div>

        {/* Life Wheel Section */}
        <div className="md:col-span-2 lg:col-span-4 mt-2">
          <LifeWheel />
        </div>

      </div>
    </div>
  );
}
