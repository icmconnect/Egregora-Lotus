import React, { useRef, useState, useEffect } from 'react';
import { X, Play, Pause, Maximize, RotateCcw, RotateCw } from 'lucide-react';

interface QuantumVideoPlayerProps {
  videoUrl: string;
  title?: string;
  onClose?: () => void;
}

const getYouTubeId = (url: string): string => {
  if (!url) return '';
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?/]+)/);
  return match ? match[1] : url;
};

export default function QuantumVideoPlayer({ videoUrl, title, onClose }: QuantumVideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoId = getYouTubeId(videoUrl);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes('youtube.com')) return;
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'infoDelivery' && data.info) {
          if (typeof data.info.currentTime === 'number') setCurrentTime(data.info.currentTime);
          if (typeof data.info.duration === 'number' && data.info.duration > 0) setDuration(data.info.duration);
          if (typeof data.info.playerState === 'number') setIsPlaying(data.info.playerState === 1);
        }
      } catch {}
    };
    window.addEventListener('message', handleMessage);
    const t = setInterval(() => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'
      );
    }, 1000);
    return () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(t);
    };
  }, []);

  const sendCommand = (func: string, args: any[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args, channel: 'widget' }), '*'
    );
  };

  const togglePlay = () => {
    isPlaying ? sendCommand('pauseVideo') : sendCommand('playVideo');
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    sendCommand('seekTo', [duration * percent, true]);
  };

  const skip = (secs: number) => sendCommand('seekTo', [currentTime + secs, true]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const formatTime = (s: number) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {onClose && (
        <div className="flex items-center justify-end">
          <button onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Container do vídeo */}
      <div 
        ref={containerRef} 
        className="relative w-full rounded-xl overflow-hidden bg-black" 
        style={{ aspectRatio: '16 / 9' }}
      >
        <iframe
          ref={iframeRef}
          src={`https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&controls=0&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&cc_load_policy=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`}
          title="Vídeo da aula"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          className="absolute inset-0 w-full h-full border-0"
          style={{ pointerEvents: 'none' }}
        />

        {/* Máscara Superior — esconde título do canal */}
        <div 
          className="absolute top-0 left-0 right-0 h-24 z-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, #0a1410 30%, transparent)' }} 
        />

        {/* Máscara Canto Inferior Direito — esconde "Assista no YouTube" */}
        <div 
          className="absolute bottom-0 right-0 w-48 h-20 z-20 pointer-events-none"
          style={{ background: 'linear-gradient(to left, #0a1410 60%, transparent)' }} 
        />

        {/* Máscara Canto Inferior Esquerdo — esconde compartilhar/relógio */}
        <div 
          className="absolute bottom-0 left-0 w-40 h-20 z-20 pointer-events-none"
          style={{ background: 'linear-gradient(to right, #0a1410 60%, transparent)' }} 
        />

        {/* Overlay transparente que impede qualquer interação com o YouTube */}
        <div 
          className="absolute inset-0 z-10"
          onClick={togglePlay}
          style={{ cursor: 'pointer' }}
        />
      </div>

      {/* Controles customizados */}
      <div className="flex items-center gap-3 bg-quantum-elevated rounded-xl px-4 py-3 border border-quantum-border">
        <button onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gold-amber text-quantum-bg flex items-center justify-center shrink-0 hover:opacity-90">
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>

        <button onClick={() => skip(-10)}
          className="w-9 h-9 rounded-full bg-quantum-bg text-text-muted flex items-center justify-center shrink-0 hover:text-gold-amber">
          <RotateCcw className="w-4 h-4" />
        </button>

        <button onClick={() => skip(10)}
          className="w-9 h-9 rounded-full bg-quantum-bg text-text-muted flex items-center justify-center shrink-0 hover:text-gold-amber">
          <RotateCw className="w-4 h-4" />
        </button>

        <div onClick={handleSeek}
          className="flex-1 h-2 bg-quantum-bg rounded-full cursor-pointer relative group">
          <div className="h-full bg-gold-amber rounded-full transition-all"
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-gold-amber opacity-0 group-hover:opacity-100"
            style={{ left: `calc(${duration > 0 ? (currentTime / duration) * 100 : 0}% - 6px)` }} />
        </div>

        <span className="text-sm text-text-muted font-mono shrink-0 tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <button onClick={toggleFullscreen}
          className="w-9 h-9 rounded-full bg-quantum-bg text-text-muted flex items-center justify-center shrink-0 hover:text-gold-amber">
          <Maximize className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
