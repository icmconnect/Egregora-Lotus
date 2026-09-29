import React, { useRef, useState, useEffect } from 'react';
import { X, Play, Pause, Maximize, RotateCcw, RotateCw } from 'lucide-react';

interface QuantumVideoPlayerProps {
  videoUrl: string;
  title?: string;
  onClose?: () => void;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

const getYouTubeId = (url: string): string => {
  if (!url) return '';
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?/]+)/);
  return match ? match[1] : url;
};

export default function QuantumVideoPlayer({ videoUrl, title, onClose }: QuantumVideoPlayerProps) {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const ytDivRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoId = getYouTubeId(videoUrl);

  // Carregar API do YouTube
  useEffect(() => {
    const loadAPI = () => {
      if (window.YT && window.YT.Player) {
        initPlayer();
        return;
      }
      if (!document.getElementById('yt-iframe-api')) {
        const tag = document.createElement('script');
        tag.id = 'yt-iframe-api';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = () => initPlayer();
    };

    const initPlayer = () => {
      if (!ytDivRef.current) return;
      playerRef.current = new window.YT.Player(ytDivRef.current, {
        videoId,
        playerVars: {
          controls: 0,
          rel: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          playsinline: 1,
          modestbranding: 1,
          showinfo: 0,
          cc_load_policy: 1,
        },
        events: {
          onReady: (e: any) => {
            setDuration(e.target.getDuration());
          },
          onStateChange: (e: any) => {
            setIsPlaying(e.data === 1);
          },
        },
      });
    };

    loadAPI();

    const interval = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime() || 0);
        const d = playerRef.current.getDuration();
        if (d && d > 0) setDuration(d);
      }
    }, 500);

    return () => {
      clearInterval(interval);
      if (playerRef.current && playerRef.current.destroy) {
        playerRef.current.destroy();
      }
    };
  }, [videoId]);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isPlaying) p.pauseVideo();
    else p.playVideo();
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    playerRef.current.seekTo(duration * percent, true);
    setCurrentTime(duration * percent);
  };

  const skip = (secs: number) => {
    if (!playerRef.current) return;
    const t = playerRef.current.getCurrentTime() + secs;
    playerRef.current.seekTo(Math.max(0, t), true);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen();
    else document.exitFullscreen();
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
        <div className="flex justify-end">
          <button onClick={onClose}
            className="w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Container do vídeo com máscaras sólidas */}
      <div ref={containerRef} className="relative w-full rounded-xl overflow-hidden bg-black" style={{ aspectRatio: '16 / 9' }}>
        {/* Div onde a API injeta o iframe */}
        <div ref={ytDivRef} className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }} />

        {/* Overlay clicável para play/pause */}
        <div 
          className="absolute top-16 bottom-14 left-0 right-0 z-30 cursor-pointer"
          onClick={togglePlay}
        />

        {/* MÁSCARAS SÓLIDAS — cobrem botões do YouTube */}
        <div className="absolute top-0 left-0 right-0 h-14 bg-black z-40 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-14 bg-black z-40 pointer-events-none" />
      </div>

      {/* Controles customizados */}
      <div className="flex items-center gap-3 bg-quantum-elevated rounded-xl px-4 py-3 border border-quantum-border">
        <button onClick={togglePlay}
          className="w-10 h-10 rounded-full bg-gold-amber text-quantum-bg flex items-center justify-center shrink-0">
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
          <div className="h-full bg-gold-amber rounded-full"
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }} />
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
