import React, { useState } from 'react';
import { BookOpen, Sparkles, Flame, Eye, PlayCircle } from 'lucide-react';
import VideoModal from '../components/VideoModal';

export default function Wisdom() {
  const [activeVideo, setActiveVideo] = useState<{url: string, title: string} | null>(null);

  const archetypes = [
    {
      title: 'Bíblia Simbólica',
      icon: BookOpen,
      color: 'text-[var(--color-neon-cyan)]',
      bg: 'bg-[var(--color-neon-cyan)]/10',
      border: 'border-[var(--color-neon-cyan)]/20',
      content: '"Pedis e não recebeis" (Tiago 4:3). Pedir na frequência da falta (ID A) apenas cria mais falta. A mecânica quântica da fé exige que o sentimento de gratidão preceda a materialização (ID B). O "deserto" não é um castigo, é o vácuo quântico necessário para a morte do ego.'
    },
    {
      title: 'Espiritismo',
      icon: Sparkles,
      color: 'text-[var(--color-neon-cyan)]',
      bg: 'bg-[var(--color-neon-cyan)]/10',
      border: 'border-[var(--color-neon-cyan)]/20',
      content: 'A afinidade de ondas fluídicas. Segundo o Espiritismo, nós atraímos espíritos e situações que estão na mesma faixa vibratória que nós. A reforma íntima nada mais é do que a alteração da matriz P+C+S para sintonizar com realidades e frequências superiores.'
    },
    {
      title: 'Umbanda / Ifá',
      icon: Flame,
      color: 'text-[var(--color-neon-cyan)]',
      bg: 'bg-[var(--color-neon-cyan)]/10',
      border: 'border-[var(--color-neon-cyan)]/20',
      content: 'Os Orixás como frequências primordiais da natureza e do campo quântico. As firmezas e oferendas não são "compras de favores", mas âncoras simbólicas que ajustam a mente subconsciente e alteram o magnetismo do observador para sintonizar com a força do arquétipo.'
    },
    {
      title: 'Neurociência (Dr. Joe Dispenza)',
      icon: Eye,
      color: 'text-violet-purple',
      bg: 'bg-violet-purple/10',
      border: 'border-violet-purple/20',
      content: 'Células que disparam juntas, se conectam. O corpo não sabe a diferença entre uma experiência real e uma puramente imaginada. Ao treinar mentalmente a Nova Identidade com emoção elevada, você sinaliza novos genes e condiciona o corpo ao futuro antes que ele aconteça.'
    }
  ];

  const aulasCurtas = [
    {
      id: 1,
      title: "Ressignificando o Medo (Algoritmo Prático)",
      duration: "5 min",
      thumbnail: "https://images.unsplash.com/photo-1518241353330-0f7941c2d1bd?w=800&auto=format&fit=crop&q=60",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ" // Placeholder, replace with actual
    },
    {
      id: 2,
      title: "Limpeza da Culpa e Auto-Julgamento",
      duration: "7 min",
      thumbnail: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
      id: 3,
      title: "Transmutando a Raiva em Força Motriz",
      duration: "6 min",
      thumbnail: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&auto=format&fit=crop&q=60",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
      id: 4,
      title: "Ancorando a Abundância (Saindo da Escassez)",
      duration: "8 min",
      thumbnail: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&auto=format&fit=crop&q=60",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    },
    {
      id: 5,
      title: "Regulação Vagal (Acalmando o Sistema Nervoso)",
      duration: "5 min",
      thumbnail: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&auto=format&fit=crop&q=60",
      url: "https://www.youtube.com/embed/dQw4w9WgXcQ"
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-500 max-w-5xl mx-auto px-4 pb-12">
      <header className="text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2">Decodificador Arquetípico & Aulas</h1>
          <p className="text-text-muted">Mensagens universais e algoritmos práticos para regulação neuro-vibracional.</p>
        </div>
      </header>

      {/* Aulas Curtas Section */}
      <section>
        <h2 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
          <PlayCircle className="w-5 h-5 text-[var(--color-neon-cyan)]" />
          Aulas Curtas e Objetivas
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {aulasCurtas.map((aula) => (
            <div 
              key={aula.id}
              className="bg-quantum-card border border-quantum-border rounded-2xl overflow-hidden group hover:border-[var(--color-neon-cyan)]/50 transition-colors cursor-pointer"
              onClick={() => setActiveVideo({ url: aula.url, title: aula.title })}
            >
              <div className="relative h-40 overflow-hidden">
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors z-10" />
                <img src={aula.thumbnail} alt={aula.title} className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform border border-white/20">
                    <PlayCircle className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 z-20 bg-black/60 px-2 py-1 rounded text-[10px] font-bold text-white backdrop-blur-sm">
                  {aula.duration}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-sm text-white mb-1 group-hover:text-[var(--color-neon-cyan)] transition-colors">{aula.title}</h3>
                <p className="text-xs text-text-muted">Prática de Regulação</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Grid de Arquétipos */}
      <section>
        <h2 className="text-xl font-display font-bold text-white mb-6 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--color-neon-cyan)]" />
          Cards de Sabedoria Diária
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {archetypes.map((arch, idx) => (
            <div key={idx} className={`p-6 md:p-8 rounded-3xl border ${arch.border} bg-quantum-card hover:bg-white/5 transition-colors group relative overflow-hidden`}>
              <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-[60px] opacity-20 group-hover:opacity-40 transition-opacity ${arch.bg}`} />
              
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${arch.bg} ${arch.color}`}>
                <arch.icon className="w-6 h-6" />
              </div>
              
              <h3 className="text-xl font-display font-medium text-white mb-4">{arch.title}</h3>
              <p className="text-text-muted leading-relaxed text-sm md:text-base">
                {arch.content}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="p-6 md:p-8 bg-gradient-to-r from-[var(--color-quantum-border)]/40 to-[var(--color-quantum-bg)]/80 border border-white/10 rounded-3xl text-center">
        <h3 className="text-lg font-medium text-white mb-2">A Matriz P+C+S</h3>
        <p className="text-sm text-text-muted max-w-2xl mx-auto leading-relaxed">
          Independente da tradição, a lei universal é a mesma: O Pensamento envia o sinal elétrico (Intenção). O Sentimento puxa a experiência como um ímã (Magnetismo). O Comportamento anchors a nova realidade no mundo físico.
        </p>
      </div>

      <VideoModal 
        isOpen={!!activeVideo} 
        onClose={() => setActiveVideo(null)} 
        videoUrl={activeVideo?.url || ''} 
        title={activeVideo?.title || ''} 
      />
    </div>
  );
}
