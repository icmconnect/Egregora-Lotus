import React from 'react';
import { X } from 'lucide-react';

interface QuantumVideoPlayerProps {
  videoUrl: string;
  title?: string;
  onClose?: () => void;
}

export function extractYouTubeId(url: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.length === 11 && !/[/.]/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return m[1];
  }
  return '';
}

export default function QuantumVideoPlayer({ videoUrl, title, onClose }: QuantumVideoPlayerProps) {
  const videoId = extractYouTubeId(videoUrl);

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Cabeçalho com título e botão fechar */}
      <div className="flex items-center justify-between">
        {title && <h3 className="text-text-main font-semibold">{title}</h3>}
        {onClose && (
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/60 text-white 
                       flex items-center justify-center hover:bg-black/80 
                       transition-colors shrink-0"
            aria-label="Fechar vídeo"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>
      
      {/* Player nativo do YouTube */}
      <div className="relative w-full rounded-xl overflow-hidden bg-black" 
           style={{ aspectRatio: '16 / 9' }}>
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&controls=1&playsinline=1`}
          title={title || 'Vídeo da aula'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
      </div>
    </div>
  );
}
