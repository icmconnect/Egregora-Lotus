import React, { useState } from 'react';
import { useAppContext, isAdminEmail } from '../context/AppContext';
import { LockOpen, Headphones, PlayCircle, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import VideoModal from '../components/VideoModal';
import { subscribeVideoCovers } from '../lib/videoCovers';

export default function Module3() {
  const { unlockModule, userProfile } = useAppContext();
  const navigate = useNavigate();
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});
  
  const isUnlocked = isAdminEmail(userProfile?.email) || (userProfile?.unlockedModule || 1) >= 4;

  const moduleVideos = [
    { id: 1, title: "Aula 1 - A Linguagem da Consciência e Intuição", url: "https://youtu.be/zsNUKq9d_14" },
    { id: 2, title: "Aula 2 - Propósito e Missão Além do Ego", url: "https://youtu.be/Ay-pG_YRNJE" },
    { id: 3, title: "Aula 3 - Ancoragem da Missão de Vida", url: "https://youtu.be/8AroW42qxRs" },
    { id: 4, title: "Aula 4 - Sustentando o Estado de Presença na Matriz", url: "https://youtu.be/1ID3UZZZzE8" },
    { id: 5, title: "Aula 5 - Ressignificação do tempo", url: "https://youtu.be/Os_d_J8k8Nk" },
  ];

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
    return `/capa-aula-m3-${video.id}.jpg`;
  };

  const handleUnlockNext = async () => {
    await unlockModule(4);
    alert('Módulo 4 (Meditações e Ancoragens) desbloqueado com sucesso!');
    navigate('/app/meditacao');
  };

  return (
    <div className="space-y-8">
      <BackButton />
      <header className="mb-4">
        <h1 className="text-3xl font-display font-bold text-[var(--color-gold-amber)] mb-2">Módulo 3: Conexão e Expansão</h1>
        <p className="text-text-muted">Aprofunde-se na linguagem da consciência, intuição, propósito e ancoragem de missão.</p>
      </header>

      {/* Video Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-amber" />
          <span>Aulas do Módulo 3</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

      {/* Unlock Module 4 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-gold-amber)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 3 e Desbloquear Meditações (Módulo 4)
          </button>
        ) : (
          <button
            onClick={() => navigate('/app/meditacao')}
            className="px-8 py-4 bg-[var(--color-terracotta)] text-white font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(78,159,61,0.4)] hover:scale-105 active:scale-95"
          >
            <Headphones className="w-5 h-5" />
            Acessar Módulo 4: Meditações e Ancoragens
          </button>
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
