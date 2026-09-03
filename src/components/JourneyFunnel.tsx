import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Lock, Unlock, CheckCircle2, PlayCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export function JourneyFunnel() {
  const { userProfile } = useAppContext();
  const navigate = useNavigate();
  const currentLevel = userProfile?.unlockedModule || 1;

  const modules = [
    {
      id: 1,
      title: "1. Desbloqueio Biológico",
      desc: "Módulo atual. Inicie seus protocolos aqui.",
      path: "/app/modulo-1"
    },
    {
      id: 2,
      title: "2. Reconfiguração de Campo",
      desc: currentLevel >= 2 ? "Acesse o Mapeamento da sua Persona." : "Bloqueado (Conclua o Desbloqueio Biológico)",
      path: "/app/modulo-2"
    },
    {
      id: 3,
      title: "3. Conexão e Expansão",
      desc: currentLevel >= 3 ? "Acesse a Sabedoria e Expansão." : "Bloqueado (Conclua as etapas anteriores)",
      path: "/app/modulo-3"
    },
    {
      id: 4,
      title: "4. Meditações e Ancoragens",
      desc: currentLevel >= 4 ? "Acesse as Meditações e Reprogramações Quânticas." : "Bloqueado (Conclua as etapas anteriores)",
      path: "/app/meditacao"
    }
  ];

  return (
    <div className="bg-quantum-card p-6 rounded-3xl shadow-xl border border-quantum-border space-y-4">
      <div>
        <h2 className="text-xl font-display font-bold text-quantum-text">Sua Jornada</h2>
        <p className="text-sm text-text-muted">Siga as etapas sequenciais para avançar.</p>
      </div>

      <div className="space-y-4 mt-4">
        {modules.map((mod) => {
          const isUnlocked = currentLevel >= mod.id;
          const isCompleted = currentLevel > mod.id;
          const isActive = currentLevel === mod.id;

          return (
            <div 
              key={mod.id}
              className={cn(
                "p-4 rounded-2xl border transition-all duration-300",
                isCompleted ? "border-[var(--color-violet-purple)]/30 bg-[var(--color-violet-purple)]/5" :
                isActive ? "border-[var(--color-neon-cyan)]/50 bg-[var(--color-neon-cyan)]/10" : 
                "border-quantum-border/50 bg-black/20 opacity-60"
              )}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className={cn(
                  "font-bold text-lg",
                  isCompleted ? "text-[var(--color-violet-purple)]" :
                  isActive ? "text-[var(--color-neon-cyan)]" : 
                  "text-text-muted"
                )}>
                  {mod.title}
                </h3>
                {isCompleted ? <CheckCircle2 className="w-5 h-5 text-[var(--color-violet-purple)]" /> :
                 isActive ? <Unlock className="w-5 h-5 text-[var(--color-neon-cyan)]" /> : 
                 <Lock className="w-5 h-5 text-text-muted" />}
              </div>
              <p className="text-sm text-text-muted mb-4">{mod.desc}</p>
              
              <button 
                onClick={() => isUnlocked && navigate(mod.path)}
                disabled={!isUnlocked}
                className={cn(
                  "w-full py-2.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all",
                  isUnlocked 
                    ? "bg-[var(--color-neon-cyan)] text-black hover:bg-opacity-90" 
                    : "bg-white/5 text-white/30 cursor-not-allowed"
                )}
              >
                {isUnlocked ? (
                   <>
                     {isCompleted ? "Revisar Módulo" : "Acessar Etapa"}
                     <PlayCircle className="w-4 h-4" />
                   </>
                ) : (
                  "Módulo Bloqueado"
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
