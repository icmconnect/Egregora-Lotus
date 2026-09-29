import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext, isAdminEmail } from '../context/AppContext';
import { LockOpen, PlayCircle, Image as ImageIcon } from 'lucide-react';
import VideoModal from '../components/VideoModal';
import { subscribeVideoCovers } from '../lib/videoCovers';
import BackButton from '../components/BackButton';

export default function Module1() {
  const { unlockModule, userProfile } = useAppContext();
  const [activeVideo, setActiveVideo] = useState<{url: string, title: string} | null>(null);
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});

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

  const getThumbnailFromUrl = (video: any): string => {
    // Usar a capa customizada baseada no ID do vídeo
    if (video.id === 1) return '/capa-aula-1.jpg';
    if (video.id === 2) return '/capa-aula-2.jpg';
    if (video.id === 3) return '/capa-aula-3.jpg';
    if (video.id === 4) return '/capa-aula-4.jpg';
    if (video.id === 5) return '/capa-aula-5.jpg';
    if (video.id === 6) return '/capa-aula-6.jpg';
    // Fallback
    return '/capa-video.jpg';
  };

  const moduleVideos = [
    { id: 1, title: "Aula 1 - O funcionamento do cérebro", url: "https://youtu.be/TYQ2M8LNgw8" },
    { id: 2, title: "Aula 2 - Sistema Nervoso Regulado", url: "https://youtu.be/OhkPOQJU-3Q" },
    { id: 3, title: "Aula 3 - Crenças Limitantes", url: "https://youtu.be/7W4VcxpViuQ" },
    { id: 4, title: "Aula 4 - Identidade e Emoção", url: "https://youtu.be/z6hh5xLY0aw" },
    { id: 5, title: "Aula 5 - Mente e Intenção", url: "https://youtu.be/Jw5HNGKfo0E" },
    { id: 6, title: "Aula 6 - Lei da Atração Aplicada", url: "https://youtu.be/4bi6Iy4PE_4" }
  ];

  const handleUnlockNext = async () => {
    await unlockModule(2);
    alert('Módulo 2 desbloqueado com sucesso! Acesse pelo menu lateral.');
  };

  const isUnlocked = isAdminEmail(userProfile?.email) || (userProfile?.unlockedModule || 1) >= 2;
  // Progress from Firestore
  const [videoProgress, setVideoProgress] = useState<Record<string, { watchedSeconds: number, duration: number, completed: boolean }>>({});
  
  useEffect(() => {
    // TODO: Fetch real progress from Firestore based on user UID
    // For now, start with empty object to fix "Already Completed" bug
    setVideoProgress({});
  }, [userProfile?.uid]);
  const isMasterAdmin = userProfile?.email === 'gustavomacedo.consultor@gmail.com' || 
                        userProfile?.email === 'nataliacontilo@gmail.com' || 
                        userProfile?.role === 'admin' || 
                        userProfile?.isAdmin === true;

  return (
    <div className="space-y-6">
      <BackButton />
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gold-amber mb-2">Módulo 1: Desbloqueio Biológico</h1>
          <p className="text-text-muted">Aprenda sobre a linguagem do corpo, crenças limitantes e regulação do sistema nervoso.</p>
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
      
      {/* Video Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {moduleVideos.map((video) => (
          <div 
            key={video.id}
            onClick={() => setActiveVideo({ url: formatYouTubeEmbedUrl(video.url), title: video.title })}
            className="bg-quantum-card border border-quantum-border p-3 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-gold-amber/50 transition-colors group"
          >
            <div className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-overlay-soft border border-quantum-border">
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
                <PlayCircle className="text-white w-6 h-6 group-hover:text-gold-amber transition-colors drop-shadow" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gold-amber/90 block mb-1">Aula {video.id}</span>
              <h3 className="text-sm font-bold text-text-main leading-snug group-hover:text-gold-amber transition-colors truncate">{video.title}</h3>
              {videoProgress[video.id] && (
                <div className="mt-2">
                  <div className="h-1 rounded-full bg-quantum-border overflow-hidden">
                    <div
                      className="h-full bg-gold-amber transition-all"
                      style={{
                        width: `${Math.min(100, ((videoProgress[video.id]?.watchedSeconds || 0) / (videoProgress[video.id]?.duration || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  {videoProgress[video.id]?.completed && (
                    <span className="text-[10px] font-bold text-emerald-400 mt-1 inline-block">✅ Concluída</span>
                  )}
                </div>
              )}
            </div>

          </div>
        ))}
      </div>

      {/* Unlock Module 2 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-gold-amber)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 1 e Desbloquear Módulo 2
          </button>
        ) : (
          <p className="text-emerald-400 font-bold flex items-center gap-2">
            <LockOpen className="w-4 h-4" /> Módulo 2 Desbloqueado!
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
