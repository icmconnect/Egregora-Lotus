import React from 'react';
import Identity from './Identity';
import { useAppContext } from '../context/AppContext';
import { LockOpen } from 'lucide-react';

export default function Module2() {
  const { unlockModule, userProfile } = useAppContext();

  const isUnlocked = (userProfile?.unlockedModule || 1) >= 3;

  const handleUnlockNext = async () => {
    await unlockModule(3);
    alert('Módulo 3 desbloqueado com sucesso! Acesse pelo menu lateral.');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold text-neon-cyan mb-2">Módulo 2: Reconfiguração do Campo</h1>
        <p className="text-text-muted">Compreenda a linguagem do universo e faça o Mapeamento da sua Persona.</p>
      </header>
      
      <div className="bg-quantum-card p-0 rounded-2xl shadow-xl overflow-hidden border border-quantum-border">
        <Identity />
      </div>

      {/* Unlock Module 3 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 2 e Desbloquear Módulo 3
          </button>
        ) : (
          <p className="text-emerald-400 font-bold flex items-center gap-2">
            <LockOpen className="w-4 h-4" /> Módulo 3 Desbloqueado!
          </p>
        )}
      </div>
    </div>
  );
}
