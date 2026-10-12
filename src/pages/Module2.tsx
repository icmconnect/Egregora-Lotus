/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext, isAdminEmail } from '../context/AppContext';
import { LockOpen, PlayCircle, Image as ImageIcon, Sparkles, Lock } from 'lucide-react';
import VideoModal from '../components/VideoModal';
import { subscribeVideoCovers } from '../lib/videoCovers';
import BackButton from '../components/BackButton';

export default function Module2() {
  const { unlockModule, userProfile } = useAppContext();
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});

  const isUnlocked = isAdminEmail(userProfile?.email) || (userProfile?.unlockedModule || 1) >= 3;
  // Mock progress for UI demonstration (Task 5)
  const videoProgress: Record<string, { watchedSeconds: number, duration: number, completed: boolean }> = {
    '1': { watchedSeconds: 920, duration: 920, completed: true },
    'm2_1': { watchedSeconds: 1155, duration: 1155, completed: true },
    'm3_1': { watchedSeconds: 1105, duration: 1105, completed: true },
  };
  const isMasterAdmin = userProfile?.email === 'gustavomacedo.consultor@gmail.com' || 
                        userProfile?.email === 'nataliacontilo@gmail.com' || 
                        userProfile?.role === 'admin' || 
                        userProfile?.isAdmin === true;

  useEffect(() => {
    const unsubscribe = subscribeVideoCovers((covers) => {
      setCustomCovers(covers);
    });
    return () => unsubscribe();
  }, []);

  const formatYouTubeEmbedUrl = (url: string): string => {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  const getYouTubeIdFromUrl = (url: string): string => {
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/watch\?v=)([^&?/]+)/);
    return match ? match[1] : '';
  };

  const getThumbnailFromUrl = (video: any): string => {
    // Usar a capa customizada baseada no ID do vídeo
    return `/capa-aula-m2-${video.id}.jpg`;
  };

  const moduleVideos = [
    { id: 1, title: "Aula 1 - Ressignificação e Matriz Quântica", url: "https://youtu.be/cHbs2rMekVM" },
    { id: 2, title: "Aula 2 - Assinatura Eletromagnética e Mudança de Frequência", url: "https://youtu.be/aDlq80Cj2NA" },
    { id: 3, title: "Aula 3 - Ancoragem do Novo Eu e Colapso da Linha de Tempo", url: "https://youtu.be/OqCzGtYmL88" },
    { id: 4, title: "Aula 4 - O Mecanismo da Transição Frequencial", url: "https://youtu.be/o7EXRACRQVs" },
    { id: 5, title: "Aula 5 - Identificando e Drenando Ruído da Persona A", url: "https://youtu.be/r-pk41Nm74E" },
    { id: 6, title: "Aula 6 - Engenharia de Frequência na Prática", url: "https://youtu.be/u_NFLtSxepI" },
    { id: 7, title: "Aula 7 - Acesso ao subconsciente e à Consciência", url: "https://youtu.be/HIwmbm7fCjk" },
  ];

  const handleUnlockNext = async () => {
    await unlockModule(3);
    alert('Módulo 3 (Conexão e Expansão) desbloqueado com sucesso! Acesse pelo menu lateral.');
  };

  return (
    <div className="space-y-8">
      <BackButton />
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gold-amber mb-2">Módulo 2: Reconfiguração do Campo</h1>
          <p className="text-text-muted">Aprenda a mecânica da assinatura eletromagnética e mapeie a transição da Persona A para a Persona B.</p>
        </div>
        {isMasterAdmin && (
          <Link
            to="/app/admin?tab=covers"
            className="self-start md:self-auto inline-flex items-center gap-2 bg-gold-amber/10 hover:bg-gold-amber/20 border border-gold-amber/40 text-gold-amber text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Gerenciar Capas das Aulas (Admin)</span>
          </Link>
        )}
      </header>

      {/* Video Section with 3 Master Classes */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-amber" />
          <span>Aulas do Módulo 2</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {moduleVideos.map((video) => (
            <div 
              key={video.id}
              onClick={() => setActiveVideo({ url: formatYouTubeEmbedUrl(video.url), title: video.title })}
              className="bg-quantum-card border border-quantum-border p-3.5 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-gold-amber/50 transition-colors group shadow-lg"
            >
              <div className="relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-overlay-soft border border-quantum-border">
                <img 
                  src={getThumbnailFromUrl(video)} 
                  alt={video.title} 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (!target.src.endsWith('/capa-video.jpg')) {
                      target.src = '/capa-video.jpg';
                    }
                  }}
                />
                <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                  <PlayCircle className="text-white w-7 h-7 group-hover:text-gold-amber transition-colors drop-shadow" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold-amber/90 block mb-1">Aula {video.id}</span>
                <h3 className="text-xs sm:text-sm font-bold text-text-main leading-snug group-hover:text-gold-amber transition-colors line-clamp-2">{video.title}</h3>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Ferramenta em preparação / Desbloqueio do Mapeamento de Identidade */}
      <div className="bg-quantum-card border border-quantum-border/60 rounded-2xl p-6 flex items-start gap-4 shadow-lg">
        <div className="w-10 h-10 rounded-xl bg-gold-amber/10 border border-gold-amber/30 flex items-center justify-center flex-shrink-0">
          <Lock className="w-5 h-5 text-gold-amber" />
        </div>
        <div>
          <h3 className="text-text-main font-bold mb-1">Ferramenta em preparação</h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Ao concluir este módulo, o <strong className="text-gold-amber">Mapeamento de Identidade</strong> será liberado no menu lateral para você mapear sua assinatura eletromagnética e a transição Persona A → Persona B.
          </p>
        </div>
      </div>

      {/* Unlock Module 3 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-gold-amber)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 2 e Desbloquear Módulo 3
          </button>
        ) : (
          <p className="text-emerald-400 font-bold flex items-center gap-2">
            <LockOpen className="w-4 h-4" /> Módulo 3 Desbloqueado!
          </p>
        )}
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
