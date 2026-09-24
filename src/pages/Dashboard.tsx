import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, BrainCircuit, Layers, Headphones, Sparkles } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { InactivityAlert } from '../components/InactivityAlert';
import CollectiveFieldWidget from '../components/CollectiveFieldWidget';
import LifeWheel from '../components/LifeWheel';

export default function Dashboard() {
  const { userProfile } = useAppContext();
  const navigate = useNavigate();

  const userName = userProfile?.displayName?.split(' ')[0] || 'Praticante';

  const modules = [
    {
      id: 'welcome',
      title: 'Boas-Vindas & Guia Inicial',
      description: 'Vídeo de introdução, ativação do campo e instruções de navegação.',
      icon: Sparkles,
      action: () => window.dispatchEvent(new CustomEvent('open-onboarding-guide')),
      badge: 'Essencial',
      color: 'text-gold-amber border-gold-amber/30 bg-gold-amber/10'
    },
    {
      id: 1,
      title: 'Módulo 1: Desbloqueio Biológico',
      description: 'Aprenda sobre a linguagem do corpo, crenças limitantes e regulação do sistema nervoso.',
      icon: BrainCircuit,
      action: () => navigate('/app/modulo-1'),
      badge: 'Módulo 1',
      color: 'text-cyan-soft border-cyan-soft/30 bg-cyan-soft/10'
    },
    {
      id: 2,
      title: 'Módulo 2: Reconfiguração do Campo',
      description: 'Mapeamento de crenças, desativação da Persona A e alinhamento do campo.',
      icon: Layers,
      action: () => navigate('/app/modulo-2'),
      badge: 'Módulo 2',
      color: 'text-terracotta border-terracotta/30 bg-terracotta/10'
    },
    {
      id: 3,
      title: 'Módulo 3: Conexão e Expansão',
      description: 'Consolidação da Persona B e ativação das leis de ressonância.',
      icon: BookOpen,
      action: () => navigate('/app/modulo-3'),
      badge: 'Módulo 3',
      color: 'text-gold-amber border-gold-amber/30 bg-gold-amber/10'
    },
    {
      id: 4,
      title: 'Módulo 4: Meditações Quânticas',
      description: 'Áudios de reprogramação e alinhamento com frequências Solfeggio.',
      icon: Headphones,
      action: () => navigate('/app/meditacao'),
      badge: 'Módulo 4',
      color: 'text-success-green border-success-green/30 bg-success-green/10'
    }
  ];

  return (
    <div className="relative animate-in fade-in duration-500 flex flex-col space-y-6">
      {/* Background Atmospheric Effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-40 z-[-1]">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[var(--color-terracotta)] rounded-full blur-[120px] opacity-20"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[var(--color-gold-amber)] rounded-full blur-[120px] opacity-20"></div>
      </div>

      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-text-main">
            Olá, {userName} 👋
          </h1>
          <p className="text-text-muted">Acompanhe seu alinhamento vibracional e acesse seus módulos de transformação.</p>
        </div>
      </header>

      {/* Inactivity Alert Banner */}
      <InactivityAlert />

      {/* Real-Time Collective Field */}
      <CollectiveFieldWidget />

      {/* Modules Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-display font-bold text-text-main">Jornada de Consciência</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div 
                key={mod.id} 
                onClick={mod.action}
                className="bg-quantum-card border border-quantum-border hover:border-gold-amber/40 rounded-3xl p-6 flex flex-col justify-between transition-all cursor-pointer group shadow-sm hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${mod.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-overlay-soft text-text-muted border border-quantum-border">
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-display font-bold text-text-main group-hover:text-gold-amber transition-colors mb-1.5">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-text-muted leading-relaxed mb-4">
                    {mod.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-gold-amber group-hover:translate-x-1 transition-transform">
                  <span>Acessar Módulo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Life Wheel Section */}
      <div className="mt-4">
        <LifeWheel />
      </div>
    </div>
  );
}
