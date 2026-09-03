import React, { useState } from 'react';
import Oracle from './Oracle';
import { useAppContext } from '../context/AppContext';
import { BrainCircuit, Fingerprint, Play, ShieldAlert, LockOpen } from 'lucide-react';
import { EchoTestAlert } from '../components/EchoTestAlert';

export default function Module1() {
  const { state, updateEchoTest, unlockModule, userProfile } = useAppContext();
  const [activeTab, setActiveTab] = useState<'oracle' | 'metacognition'>('oracle');
  const [egoPattern, setEgoPattern] = useState(state.latestEchoTest?.egoResistancePattern || '');
  const [counterCommand, setCounterCommand] = useState(state.latestEchoTest?.counterAttackCommand || '');
  const [selectedTimes, setSelectedTimes] = useState<string[]>(state.latestEchoTest?.scheduledTimes || []);

  const handleSaveMetacognition = () => {
    updateEchoTest({
      active: true,
      egoResistancePattern: egoPattern,
      counterAttackCommand: counterCommand,
      scheduledTimes: selectedTimes,
      history: state.latestEchoTest?.history || []
    });
    alert('Configuração de Metacognição salva com sucesso!');
  };

  const toggleTime = (time: string) => {
    if (selectedTimes.includes(time)) {
      setSelectedTimes(selectedTimes.filter(t => t !== time));
    } else {
      setSelectedTimes([...selectedTimes, time]);
    }
  };

  const isUnlocked = (userProfile?.unlockedModule || 1) >= 2;

  const handleUnlockNext = async () => {
    await unlockModule(2);
    alert('Módulo 2 desbloqueado com sucesso! Acesse pelo menu lateral.');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold text-neon-cyan mb-2">Módulo 1: Desbloqueio Biológico</h1>
        <p className="text-text-muted">Aprenda sobre a linguagem do corpo, crenças limitantes e regulação do sistema nervoso.</p>
      </header>
      
      <div className="flex gap-4 mb-6 border-b border-quantum-border pb-2">
        <button 
          onClick={() => setActiveTab('oracle')}
          className={`flex items-center gap-2 px-4 py-2 rounded-t-xl transition-all ${activeTab === 'oracle' ? 'bg-[var(--color-neon-cyan)] text-quantum-bg font-bold' : 'text-text-muted hover:bg-quantum-border/50'}`}
        >
          <Fingerprint className="w-4 h-4" />
          Oráculo (Diagnóstico)
        </button>
        <button 
          onClick={() => setActiveTab('metacognition')}
          className={`flex items-center gap-2 px-4 py-2 rounded-t-xl transition-all ${activeTab === 'metacognition' ? 'bg-[var(--color-neon-cyan)] text-quantum-bg font-bold' : 'text-text-muted hover:bg-quantum-border/50'}`}
        >
          <ShieldAlert className="w-4 h-4" />
          Metacognição (Teste do Eco)
        </button>
      </div>

      {activeTab === 'oracle' ? (
        <div className="bg-quantum-card rounded-2xl shadow-xl overflow-hidden p-0 border border-quantum-border">
          <Oracle />
        </div>
      ) : (
        <div className="bg-quantum-card p-6 rounded-2xl shadow-xl border border-quantum-border space-y-6">
          <h2 className="text-xl font-bold text-neon-cyan">Configuração do Teste do Eco</h2>
          <p className="text-text-muted text-sm">Monitore e contra-ataque suas crenças limitantes ao longo do dia.</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Padrão de Resistência do Ego (Crença limitante)</label>
              <input 
                type="text" 
                value={egoPattern}
                onChange={(e) => setEgoPattern(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-neon-cyan transition-colors"
                placeholder="Ex: Eu não sou bom o suficiente..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1">Comando de Contra-Ataque (Nova verdade)</label>
              <input 
                type="text" 
                value={counterCommand}
                onChange={(e) => setCounterCommand(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-neon-cyan transition-colors"
                placeholder="Ex: Eu sou capaz e construo minha realidade."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Horários de Disparo (Notificações)</label>
              <div className="flex flex-wrap gap-2">
                {['09:00', '12:00', '15:00', '18:00', '21:00'].map(time => (
                  <button
                    key={time}
                    onClick={() => toggleTime(time)}
                    className={`px-3 py-1 rounded-lg text-sm border transition-all ${
                      selectedTimes.includes(time) 
                        ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan' 
                        : 'bg-quantum-bg border-quantum-border text-text-muted hover:border-text-muted'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSaveMetacognition}
              className="w-full sm:w-auto mt-4 px-6 py-3 bg-[var(--color-neon-cyan)] text-quantum-bg font-bold rounded-xl font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-5 h-5" />
              Ativar Metacognição
            </button>
          </div>
          
          <EchoTestAlert />
        </div>
      )}

      {/* Unlock Module 2 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 1 e Desbloquear Módulo 2
          </button>
        ) : (
          <p className="text-emerald-400 font-bold flex items-center gap-2">
            <LockOpen className="w-4 h-4" /> Módulo 2 Desbloqueado!
          </p>
        )}
      </div>
    </div>
  );
}
