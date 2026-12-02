import React from 'react';
import BackButton from '../components/BackButton';

const HORUS_ICON_URL = 'https://res.cloudinary.com/omdvcma9/image/upload/v1796243352/horus-icon.jpg';

export default function ModuleHorus() {
  return (
    <div className="space-y-6">
      <BackButton />
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gold-amber mb-2">Módulo Hórus</h1>
          <p className="text-text-muted">Novo módulo em preparação na plataforma Egrégora Lotus.</p>
        </div>
      </header>

      {/* Coming Soon Block */}
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-10 md:p-16 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[400px] shadow-2xl">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-gold-amber/10 blur-[90px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-terracotta/15 blur-[60px]" />
        </div>

        <div className="relative z-10 flex flex-col items-center max-w-md mx-auto">
          <div className="mb-6 rounded-2xl p-1 bg-gradient-to-br from-gold-amber/40 via-amber-500/20 to-terracotta/30 shadow-[0_0_45px_rgba(212,175,55,0.3)]">
            <img
              src={HORUS_ICON_URL}
              alt="Módulo Hórus"
              className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl object-cover shadow-lg shadow-gold-amber/20"
            />
          </div>

          <h2 className="text-3xl md:text-4xl font-display font-bold text-text-main tracking-tight mb-2">
            Módulo Hórus
          </h2>

          <p className="text-sm md:text-base font-mono uppercase tracking-[0.25em] text-gold-amber font-bold mb-5">
            Em Breve
          </p>

          <p className="text-sm text-text-muted leading-relaxed">
            Este módulo está sendo preparado com exclusividade. Fique atento às notificações.
          </p>
        </div>
      </div>
    </div>
  );
}
