import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import LotusLogo from '../LotusLogo';

interface PortalLoaderProps {
  onComplete: () => void;
}

const phrases = [
  "Calibrando campos morfogenéticos...",
  "Acessando oráculo quântico...",
  "Sincronizando matriz de identidade...",
  "Estabelecendo coerência cardíaca..."
];

export function PortalLoader({ onComplete }: PortalLoaderProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev < phrases.length - 1 ? prev + 1 : prev));
    }, 800);

    const timeout = setTimeout(() => {
      onComplete();
    }, 3500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="fixed inset-0 z-[100] bg-quantum-bg flex flex-col items-center justify-center p-6 text-center"
    >
      {/* Dynamic ambient glow */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute w-64 h-64 rounded-full bg-neon-cyan/20 blur-[100px]"
      />

      <motion.div
        animate={{ 
          rotate: [0, 360],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="relative z-10 mb-8"
      >
        <LotusLogo size="lg" />
      </motion.div>

      <div className="relative z-10 h-8 mt-4 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={phraseIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="text-neon-cyan font-medium text-sm tracking-widest uppercase"
          >
            {phrases[phraseIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Progress Bar */}
      <div className="w-48 h-1 bg-white/5 rounded-full mt-6 overflow-hidden">
        <motion.div
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 3.2, ease: "easeInOut" }}
          className="h-full bg-gradient-to-r from-violet-purple to-neon-cyan"
        />
      </div>
    </motion.div>
  );
}
