import React, { useState } from 'react';
import BackButton from '../components/BackButton';
import VideoModal from '../components/VideoModal';
import { PlayCircle, FileText, Sparkles } from 'lucide-react';

const HORUS_ICON_URL = 'https://res.cloudinary.com/omdvcma9/image/upload/v1796243352/horus-icon.jpg';

export default function ModuleHorus() {
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);

  // Função idêntica à dos outros módulos para formatar o link do YouTube
  const formatYouTubeEmbedUrl = (url: string): string => {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  // Adicionado o vídeo que você passou
  const moduleVideos = [
    { id: 1, title: "Aula 1 - Módulo Hórus", url: "https://youtu.be/2lB8X9gpmrg" }
  ];

  const pdfUrl = "https://res.cloudinary.com/omdvcma9/image/upload/v1796850336/Apostila_Horus_Natalia_Halabi_Final.pdf";

  return (
    <div className="space-y-6">
      <BackButton />
      
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Mantive o ícone do Hórus para não perder a identidade visual */}
          <img
            src={HORUS_ICON_URL}
            alt="Módulo Hórus"
            className="w-16 h-16 rounded-2xl object-cover shadow-lg shadow-gold-amber/20"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <div>
            <h1 className="text-3xl font-display font-bold text-gold-amber mb-1">Módulo Hórus</h1>
            <p className="text-text-muted">Conteúdo exclusivo do Módulo Hórus.</p>
          </div>
        </div>
      </header>

      {/* Seção de Vídeo - Mesmo padrão visual do Módulo 2 */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-text-main flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-gold-amber" />
          <span>Aulas do Módulo Hórus</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {moduleVideos.map((video) => (
            <div 
              key={video.id}
              onClick={() => setActiveVideo({ url: formatYouTubeEmbedUrl(video.url), title: video.title })}
              className="bg-quantum-card border border-quantum-border p-3 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-gold-amber/50 transition-colors group"
            >
              <div className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-overlay-soft border border-quantum-border">
                <img 
                  src={`https://img.youtube.com/vi/2lB8X9gpmrg/hqdefault.jpg`} 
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
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Seção do PDF - Mesmo padrão visual */}
      <div className="mt-8 pt-8 border-t border-quantum-border">
        <h2 className="text-lg font-bold text-text-main flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-gold-amber" />
          <span>Material de Apoio</span>
        </h2>
        <a 
          href={pdfUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-quantum-card border border-quantum-border p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-gold-amber/50 transition-colors group max-w-md"
        >
          <div className="w-12 h-12 rounded-xl bg-gold-amber/10 border border-gold-amber/30 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-gold-amber" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-main group-hover:text-gold-amber transition-colors">Apostila Hórus - Natalia Halabi</h3>
            <p className="text-xs text-text-muted mt-1">Clique para abrir o PDF</p>
          </div>
        </a>
      </div>

      {/* O MESMO VideoModal dos outros módulos (Garante que o YouTube não mostre controles) */}
      <VideoModal 
        isOpen={!!activeVideo} 
        onClose={() => setActiveVideo(null)} 
        videoUrl={activeVideo?.url || ''} 
        title={activeVideo?.title || ''} 
      />
    </div>
  );
}