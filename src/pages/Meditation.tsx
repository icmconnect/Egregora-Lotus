import React from 'react';
import { Headphones, Aperture } from 'lucide-react';
import BackButton from '../components/BackButton';
import MeditationsSection from '../components/MeditationsSection';

export default function Meditation() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto px-4 bg-quantum-bg min-h-screen">
      <BackButton />
      
      <header className="mb-6">
        <div className="flex items-center gap-2 text-xs font-bold text-gold-amber uppercase tracking-widest mb-2 font-mono">
          <Aperture className="w-4 h-4" />
          <span>Módulo 4: Meditações Quânticas</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-text-main">
          Áudios de Reprogramação & Alinhamento
        </h1>
        <p className="text-text-muted text-sm md:text-base max-w-2xl">
          Sintonize sua frequência vibracional e ancore a identidade da Persona B através de meditações profundas de reprogramação neurológica. 
          <span className="block mt-2 text-xs text-neon-cyan/80 font-medium bg-overlay-soft p-2 rounded-lg border border-quantum-border">Nota: Utilizamos frequências Solfeggio de alta precisão para sincronização hemisférica.</span>
        </p>
      </header>

      <section className="space-y-4">
        <MeditationsSection />
      </section>
    </div>
  );
}
