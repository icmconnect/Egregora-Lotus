import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HeartPulse, X, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';

export function PanicButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    let interval: number;
    
    if (isOpen) {
      interval = window.setInterval(() => {
        setTicks((t) => t + 1);
      }, 1000);
    } else {
      setTicks(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOpen]);

  useEffect(() => {
    if (window.location.search.includes('panic=true')) {
      setIsOpen(true);
    }

    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-panic-button', handleOpen);
    
    return () => {
      window.removeEventListener('open-panic-button', handleOpen);
    };
  }, []);

  const cycleTick = ticks % 20;
  let phase: 'Inspirar' | 'Prender (Cheio)' | 'Expirar' | 'Prender (Vazio)' = 'Inspirar';
  let timer = 5;

  if (cycleTick < 5) {
    phase = 'Inspirar';
    timer = 5 - cycleTick;
  } else if (cycleTick < 10) {
    phase = 'Prender (Cheio)';
    timer = 5 - (cycleTick - 5);
  } else if (cycleTick < 15) {
    phase = 'Expirar';
    timer = 5 - (cycleTick - 10);
  } else {
    phase = 'Prender (Vazio)';
    timer = 5 - (cycleTick - 15);
  }

  const getPhaseLabel = () => {
    switch (phase) {
      case 'Inspirar': return 'Puxando o ar...';
      case 'Prender (Cheio)': return 'Segurando o ar...';
      case 'Expirar': return 'Soltando o ar...';
      case 'Prender (Vazio)': return 'Segurando sem ar...';
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/app?panic=true`;
    const shareText = `Precisa de ajuda para se acalmar? Acesse o S.O.S de Respiração (Ponto Zero) da Égrégora Lótus e recupere o seu centro: ${shareUrl}`;
    if (navigator.share) {
      navigator.share({
        title: 'Ponto Zero - Égrégora Lótus',
        text: shareText,
        url: shareUrl,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(shareText);
      alert('Link copiado para a área de transferência!');
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-50 w-14 h-14 bg-gradient-to-tr from-rose-500 to-orange-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:scale-110 active:scale-95 transition-all group"
        title="Botão de Pânico (S.O.S)"
      >
        <HeartPulse className="w-6 h-6 text-white group-hover:animate-pulse" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6"
          >
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-6 right-6 p-2 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-8 h-8" />
            </button>

            <div className="text-center mb-12">
              <h2 className="text-3xl font-display font-bold text-white mb-2">Respiração de Emergência</h2>
              <p className="text-white/60">Acompanhe o círculo para regular seu sistema nervoso.</p>
            </div>

            <div className="relative w-full h-80 flex items-center justify-center mb-12 mt-4">
              {/* Box Breathing Phase Indicators (4 steps) */}
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 px-4 py-2 rounded-full border border-white/10 z-20">
                {['Inspirar', 'Prender (Cheio)', 'Expirar', 'Prender (Vazio)'].map((p, idx) => (
                  <React.Fragment key={p}>
                    <div 
                      className={cn(
                        "text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-lg transition-all duration-500",
                        phase === p ? "bg-white/20 text-white" : "text-white/30"
                      )}
                    >
                      {p.split(' ')[0]}
                    </div>
                    {idx < 3 && <div className="w-4 h-px bg-white/10" />}
                  </React.Fragment>
                ))}
              </div>

              {/* Outer pulsing ring */}
              <motion.div 
                className="absolute w-40 h-40 rounded-full border-2"
                initial={{ scale: 1, backgroundColor: 'rgba(34, 211, 238, 0)', borderColor: 'rgba(34, 211, 238, 0)' }}
                animate={phase}
                variants={{
                  'Inspirar': {
                    scale: 2.2,
                    backgroundColor: 'rgba(34, 211, 238, 0.15)',
                    borderColor: 'rgba(34, 211, 238, 0.4)',
                    boxShadow: '0 0 40px rgba(34, 211, 238, 0.2)',
                    transition: { duration: 5, ease: "linear" }
                  },
                  'Prender (Cheio)': {
                    scale: 2.2,
                    backgroundColor: 'rgba(192, 132, 252, 0.25)',
                    borderColor: 'rgba(192, 132, 252, 0.8)',
                    boxShadow: '0 0 60px rgba(192, 132, 252, 0.5)',
                    transition: { duration: 0.5, ease: "easeOut" }
                  },
                  'Expirar': {
                    scale: 1,
                    backgroundColor: 'rgba(251, 191, 36, 0.15)',
                    borderColor: 'rgba(251, 191, 36, 0.4)',
                    boxShadow: '0 0 0px rgba(251, 191, 36, 0)',
                    transition: { duration: 5, ease: "linear" }
                  },
                  'Prender (Vazio)': {
                    scale: 1,
                    backgroundColor: 'rgba(148, 163, 184, 0.15)',
                    borderColor: 'rgba(148, 163, 184, 0.4)',
                    boxShadow: '0 0 0px rgba(148, 163, 184, 0)',
                    transition: { duration: 0.5, ease: "easeOut" }
                  }
                }}
              />
              {/* Inner core */}
              <div className="relative z-10 w-44 h-44 bg-black/40 rounded-full backdrop-blur-xl border border-white/20 flex flex-col items-center justify-center text-center p-2 shadow-2xl">
                <svg className="absolute inset-0 w-full h-full -rotate-90" key={phase}>
                  <motion.circle
                    cx="88" cy="88" r="86"
                    fill="transparent"
                    stroke={
                      phase === 'Inspirar' ? '#22d3ee' :
                      phase === 'Prender (Cheio)' ? '#c084fc' :
                      phase === 'Expirar' ? '#fbbf24' :
                      '#94a3b8'
                    }
                    strokeWidth="4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 5, ease: "linear" }}
                  />
                </svg>
                <span className="text-lg font-bold uppercase tracking-wider text-white mb-1 z-10">{phase}</span>
                <span className="text-xs text-white/70 uppercase tracking-widest mb-2 h-4 z-10">{getPhaseLabel()}</span>
                <span className="text-5xl font-mono font-light text-white z-10">{timer}</span>
              </div>
            </div>
            
            <p className="text-xs text-white/40 max-w-sm text-center mb-8">
              A técnica de respiração (5-5-5-5) interrompe o ciclo de ansiedade no cérebro e devolve o controle à sua consciência. Continue até se sentir centrado novamente.
            </p>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white transition-all active:scale-95"
            >
              <Share2 className="w-5 h-5" />
              <span className="text-sm font-semibold">Compartilhar Ponto Zero</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
