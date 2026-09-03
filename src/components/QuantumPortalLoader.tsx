import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LotusLogo from './LotusLogo';

interface QuantumPortalLoaderProps {
  onComplete: () => void;
}

const PHRASES = [
  "Sintonizando campo...",
  "Calculando matriz de coerência...",
  "Alinhando frequência da consciência...",
  "Mapeando Matrizes de Identidade...",
  "Calculando Coerência P+C+S...",
  "Acessando Portal Quântico..."
];

export default function QuantumPortalLoader({ onComplete }: QuantumPortalLoaderProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex(prev => (prev + 1) % PHRASES.length);
    }, 800); // change phrase every 800ms

    const timer = setTimeout(() => {
      onComplete();
    }, 2500); // 2.5s total loading time

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[1000] bg-[#070510] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Deep Space Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] rounded-full bg-violet-purple/10 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] max-w-[400px] rounded-full bg-neon-cyan/20 blur-[100px]" />
      </div>

      {/* Floating Particles (CSS) */}
      <div className="absolute inset-0 overflow-hidden opacity-50">
         {[...Array(20)].map((_, i) => (
           <motion.div
             key={i}
             className="absolute w-1 h-1 bg-white rounded-full"
             initial={{ 
               x: Math.random() * window.innerWidth, 
               y: Math.random() * window.innerHeight,
               scale: Math.random() * 0.5 + 0.5,
               opacity: Math.random() * 0.5 + 0.2
             }}
             animate={{
               y: [null, Math.random() * -100 - 50],
               opacity: [null, 0]
             }}
             transition={{
               duration: Math.random() * 2 + 1.5,
               repeat: Infinity,
               ease: "linear"
             }}
           />
         ))}
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <LotusLogo size="xl" animated={true} />
        </motion.div>

        <div className="mt-8 h-8 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={phraseIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-white/80 font-mono text-sm tracking-widest uppercase text-center"
            >
              {PHRASES[phraseIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
        
        {/* Loading Bar */}
        <div className="w-48 h-1 bg-white/10 rounded-full mt-6 overflow-hidden relative">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.3, ease: "easeInOut" }}
            className="absolute top-0 left-0 bottom-0 bg-gradient-to-r from-violet-purple to-neon-cyan"
          />
        </div>
      </div>
    </motion.div>
  );
}
