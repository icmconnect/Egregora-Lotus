import React, { useMemo, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';

export function QuantumOrb({ className }: { className?: string }) {
  const { state } = useAppContext();
  
  // Calculate average coherence from the last 7 check-ins
  const recentCheckIns = state.checkIns.slice(-7);
  const avgCoherence = recentCheckIns.length > 0 
    ? recentCheckIns.reduce((acc, curr) => acc + curr.coherence, 0) / recentCheckIns.length
    : 0;

  // Generate particles based on coherence
  const [particles, setParticles] = useState<{ id: number, x: number, y: number, size: number, duration: number }[]>([]);

  useEffect(() => {
    // Generate particles
    const count = Math.max(10, Math.floor(avgCoherence / 2)); // More coherence = more particles
    const newParticles = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1,
      duration: Math.random() * 3 + 2,
    }));
    setParticles(newParticles);
  }, [avgCoherence]);

  // Determine color based on coherence
  const isPerfect = avgCoherence >= 95;

  const orbColor = useMemo(() => {
    if (isPerfect) return 'rgba(0, 242, 254, 1)'; // Solid Neon Cyan
    if (avgCoherence < 40) return 'rgba(188, 19, 254, 0.8)'; // Violet
    if (avgCoherence < 70) return 'rgba(255, 215, 0, 0.8)'; // Gold
    return 'rgba(0, 242, 254, 0.9)'; // Neon Cyan
  }, [avgCoherence, isPerfect]);

  const blurColor = useMemo(() => {
    if (isPerfect) return 'rgba(0, 242, 254, 0.7)'; // High intensity cyan blur
    if (avgCoherence < 40) return 'rgba(188, 19, 254, 0.4)';
    if (avgCoherence < 70) return 'rgba(255, 215, 0, 0.4)';
    return 'rgba(0, 242, 254, 0.5)';
  }, [avgCoherence, isPerfect]);

  const particleColor = useMemo(() => {
    if (isPerfect) return '#00f2ff';
    if (avgCoherence < 40) return '#bc13fe';
    if (avgCoherence < 70) return '#ffd700';
    return '#00f2ff';
  }, [avgCoherence, isPerfect]);

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {/* Background Outer Glow */}
      <motion.div
        className="absolute w-48 h-48 rounded-full blur-[60px]"
        animate={{
          backgroundColor: blurColor,
          scale: isPerfect ? [1, 1.25, 0.95, 1.25, 1] : [1, 1.2, 1],
          opacity: isPerfect ? [0.7, 0.95, 0.7] : [0.6, 0.8, 0.6],
        }}
        transition={{
          duration: isPerfect ? 2.5 : 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Special Spinning Quantum Ring for 100% Coherence */}
      {isPerfect && (
        <motion.div 
          className="absolute w-[150px] h-[150px] rounded-full border border-dashed border-[#00f2ff]/50"
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
      )}
      
      <motion.div
        className="relative z-10 w-32 h-32 rounded-full flex items-center justify-center backdrop-blur-md border border-white/10 overflow-hidden"
        style={{
          background: isPerfect 
            ? 'radial-gradient(circle at 30% 30%, #00f2ff, #bc13fe)'
            : `radial-gradient(circle at 30% 30%, ${orbColor}, transparent)`
        }}
        animate={{
          boxShadow: [
            `0 0 20px ${blurColor}`,
            isPerfect ? `0 0 80px rgba(0, 242, 254, 0.8)` : `0 0 60px ${blurColor}`,
            `0 0 20px ${blurColor}`,
          ],
          scale: isPerfect ? [1, 1.05, 1] : [1, 1, 1]
        }}
        transition={{
          duration: isPerfect ? 2 : 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Particles */}
        <div className="absolute inset-0 pointer-events-none">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full"
              style={{
                width: p.size,
                height: p.size,
                backgroundColor: particleColor,
                left: `${p.x}%`,
                top: `${p.y}%`,
              }}
              animate={{
                x: [0, (Math.random() - 0.5) * 50, 0],
                y: [0, (Math.random() - 0.5) * 50, 0],
                opacity: [0, 1, 0],
                scale: [1, 1.5, 1],
              }}
              transition={{
                duration: p.duration * (isPerfect ? 0.4 : avgCoherence > 70 ? 0.5 : 1), // Faster if more coherence
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </div>

        <div className="text-center font-display relative z-20">
          <div className="text-3xl font-bold text-white drop-shadow-md">
            {Math.round(avgCoherence)}%
          </div>
          <div className="text-[10px] uppercase tracking-widest text-white/70">
            {isPerfect ? "Alinhamento Total" : "Coerência"}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
