import React from 'react';
import Wisdom from './Wisdom';
import { useAppContext } from '../context/AppContext';
import { LockOpen, Headphones } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Module3() {
  const { unlockModule, userProfile } = useAppContext();
  const navigate = useNavigate();
  const isUnlocked = (userProfile?.unlockedModule || 1) >= 4;

  const handleUnlockNext = async () => {
    await unlockModule(4);
    alert('Módulo 4 (Meditações e Ancoragens) desbloqueado com sucesso!');
    navigate('/app/meditacao');
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-display font-bold text-[var(--color-neon-cyan)] mb-2">Módulo 3: Conexão e Expansão</h1>
        <p className="text-text-muted">Aprofunde-se na linguagem da consciência, intuição, propósito e ancoragem de missão.</p>
      </header>
      
      <div className="bg-quantum-card p-0 rounded-2xl shadow-xl overflow-hidden border border-quantum-border">
        {/* We use Wisdom for the spiritual content */}
        <Wisdom />
      </div>

      {/* Unlock Module 4 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 3 e Desbloquear Meditações (Módulo 4)
          </button>
        ) : (
          <button
            onClick={() => navigate('/app/meditacao')}
            className="px-8 py-4 bg-[var(--color-violet-purple)] text-white font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(78,159,61,0.4)] hover:scale-105 active:scale-95"
          >
            <Headphones className="w-5 h-5" />
            Acessar Módulo 4: Meditações e Ancoragens
          </button>
        )}
      </div>
    </div>
  );
}
