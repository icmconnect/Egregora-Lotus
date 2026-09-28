import React, { useRef, useState, useEffect } from 'react';
import { X, Play, Pause } from 'lucide-react';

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
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Registra API do YouTube no iframe
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://www.youtube.com') return;
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'onReady') {
          iframe.contentWindow?.postMessage(
            JSON.stringify({ event: 'listening', id: 1 }), '*'
          );
        }
        if (data.event === 'infoDelivery' && data.info) {
          if (typeof data.info.currentTime === 'number') setCurrentTime(data.info.currentTime);
          if (typeof data.info.duration === 'number' && data.info.duration > 0) setDuration(data.info.duration);
          if (typeof data.info.playerState === 'number') setIsPlaying(data.info.playerState === 1);
        }
      } catch {}
    };

    window.addEventListener('message', handleMessage);
    
    // Inicia comunicação com o iframe
    const t = setTimeout(() => {
      iframe.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1 }), '*'
      );
    }, 1000);

    return () => {
      window.removeEventListener('message', handleMessage);
      clearTimeout(t);
    };
  }, [videoId]);

  const sendCommand = (func: string, args: any[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }), '*'
    );
  };

  const togglePlay = () => {
    isPlaying ? sendCommand('pauseVideo') : sendCommand('playVideo');
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = duration * percent;
    sendCommand('seekTo', [newTime, true]);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        {title && <h3 className="text-text-main font-semibold">{title}</h3>}
        {onClose && (
          <button onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/60 text-white 
                       flex items-center justify-center hover:bg-black/80 shrink-0">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Player */}
      <div className="relative w-full rounded-xl overflow-hidden bg-black"
           style={{ aspectRatio: '16 / 9' }}>
        <iframe
          ref={iframeRef}
          src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1&controls=0&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`}
          title={title || 'Vídeo'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen={false}
        />
      </div>

      {/* Controles customizados */}
      <div className="flex items-center gap-3 bg-quantum-elevated rounded-xl p-3 border border-quantum-border">
        <button onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gold-amber text-quantum-bg flex items-center justify-center shrink-0 hover:opacity-90">
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        {/* Barra de progresso clicável */}
        <div 
          onClick={handleSeek}
          className="flex-1 h-2 bg-quantum-bg rounded-full cursor-pointer relative group"
        >
          <div 
            className="h-full bg-gold-amber rounded-full transition-all"
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
          />
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-gold-amber 
                       opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ left: `calc(${duration > 0 ? (currentTime / duration) * 100 : 0}% - 6px)` }}
          />
        </div>

        <span className="text-sm text-text-muted font-mono tabular-nums shrink-0">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
