import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Minimize2, X, Maximize2 } from 'lucide-react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
    _ytApiLoading?: boolean;
    _ytReadyCallbacks?: (() => void)[];
  }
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

let ytApiPromise: Promise<any> | null = null;

function loadYouTubeAPI(): Promise<any> {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previous) previous();
      resolve(window.YT);
    };
  });
  return ytApiPromise;
}

interface QuantumVideoPlayerProps {
  videoUrl: string;
  title?: string;
  autoPlay?: boolean;
  className?: string;
  onEnded?: () => void;
}

export default function QuantumVideoPlayer({
  videoUrl,
  autoPlay = false,
  className = '',
  onEnded,
}: QuantumVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);

  const videoId = extractYouTubeId(videoUrl);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://www.youtube.com') return;
      try {
        const data = JSON.parse(event.data);
        if (data.event === 'infoDelivery' && data.info) {
          if (data.info.currentTime !== undefined) setCurrentTime(data.info.currentTime);
          if (data.info.duration !== undefined) setDuration(data.info.duration);
        }
      } catch (e) {}
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
  };

  // Sinalizar player aberto/fullscreen para ocultar botões flutuantes
  useEffect(() => {
    if (isFullscreen) {
      document.body.classList.add('video-modal-open');
      return () => {
        document.body.classList.remove('video-modal-open');
      };
    }
  }, [isFullscreen]);

  // Bloqueio de scroll do body em fullscreen
  useEffect(() => {
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Listener de ESC para sair do fake fullscreen
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isFullscreen]);

  // Recalcular tamanho do YouTube player quando entrar/sair do fake fullscreen
  useEffect(() => {
    if (!playerRef.current?.setSize) return;
    const timer = setTimeout(() => {
      try {
        if (isFullscreen) {
          playerRef.current.setSize(window.innerWidth, window.innerHeight);
        } else {
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) playerRef.current.setSize(rect.width, rect.height);
        }
      } catch (e) {
        console.warn('Erro ao redimensionar:', e);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // Listener de resize e rotação de tela com debounce de segurança para mobile
  useEffect(() => {
    if (!isFullscreen) return;
    const handleResize = () => {
      setTimeout(() => {
        try {
          if (playerRef.current?.setSize) {
            playerRef.current.setSize(window.innerWidth, window.innerHeight);
          }
        } catch (e) {
          console.warn('Erro no resize:', e);
        }
      }, 500);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [isFullscreen]);

  // Inicializar player — SEMPRE montado, nunca desmonta
  useEffect(() => {
    if (!videoId) return;
    let cancelled = false;
    setIsPlayerReady(false);

    const setup = async () => {
      const YT = await loadYouTubeAPI();
      if (cancelled || !playerContainerRef.current) return;

      // 🔴 DESTRUIR PLAYER ANTIGO ANTES DE CRIAR NOVO
      if (playerRef.current && playerRef.current.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.warn('[Player] Erro ao destruir player antigo:', e);
        }
        playerRef.current = null;
      }

      // 🔴 LIMPAR CONTAINER E CRIAR NOVO
      playerContainerRef.current.innerHTML = '';
      const inner = document.createElement('div');
      inner.id = `yt-player-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      playerContainerRef.current.appendChild(inner);

      playerRef.current = new YT.Player(inner.id, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: autoPlay ? 1 : 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          showinfo: 0,
          cc_load_policy: 0,
          origin: window.location.origin,
          enablejsapi: 1,
        },
        events: {
          onReady: (e: any) => {
            if (cancelled) return;
            setIsPlayerReady(true);
            if (autoPlay) {
              e.target.playVideo();
            }
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = setInterval(() => {
              try {
                const t = e.target.getCurrentTime();
                const d = e.target.getDuration();
                if (d > 0) setProgress((t / d) * 100);
              } catch {}
            }, 500);
          },
          onStateChange: (e: any) => {
            if (cancelled) return;
            setIsPlaying(e.data === 1);
            if (e.data === 0 && onEnded) {
              onEnded();
            }
          },
        },
      });
    };

    setup();

    return () => {
      cancelled = true;
      setIsPlayerReady(false);
      if (intervalRef.current) clearInterval(intervalRef.current);
      // 🔴 DESTRUIR NO CLEANUP
      if (playerRef.current && playerRef.current.destroy) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          console.warn('[Player] Erro ao destruir no cleanup:', e);
        }
        playerRef.current = null;
      }
    };
  }, [videoId, autoPlay, onEnded]);

  const togglePlay = () => {
    if (!playerRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } catch {}
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!playerRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = x / rect.width;
    const duration = playerRef.current.getDuration();
    const newTime = duration * percent;
    playerRef.current.seekTo(newTime, true);
  };

  const handleJump = (seconds: number) => {
    if (!playerRef.current) return;
    const currentTime = playerRef.current.getCurrentTime();
    playerRef.current.seekTo(currentTime + seconds, true);
  };

  return (
    <div className={`relative w-full ${className}`}>
      {/* Botão de fechar - SEMPRE VISÍVEL ACIMA DO PLAYER */}
      <div className="flex justify-end mb-2">
        <button
          type="button"
          onClick={() => {
            if (isFullscreen) toggleFullscreen();
            // Handle external close if needed
          }}
          aria-label="Fechar"
          className="w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Container do player: condicional entre normal e fullscreen */}
      <div
        ref={containerRef}
        className={
          isFullscreen
            ? "fixed inset-0 z-[99999] bg-black"
            : "relative w-full overflow-hidden rounded-2xl bg-black"
        }
        style={isFullscreen ? undefined : { aspectRatio: '16/9' }}
      >

        <div ref={playerContainerRef} className="absolute inset-0 w-full h-full overflow-hidden" />
        <div className="absolute inset-0 z-10" onClick={(e) => e.stopPropagation()} />

        {/* Barra preta só no modo normal */}
        {!isFullscreen && (
          <div className="absolute bottom-0 left-0 right-0 bg-black z-10 h-[9%]" />
        )}

        {/* Controles em fullscreen */}
        {isFullscreen && (
          <div
            className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center gap-3"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' }}
          >
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-12 h-12 rounded-full bg-cyan-400 text-black flex items-center justify-center shrink-0"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 ml-0.5 fill-current" />}
            </button>
            <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-cyan-400" style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} />
            </div>
            <span className="text-xs font-mono text-white shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <button
              onClick={toggleFullscreen}
              aria-label="Sair da tela cheia"
              className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center shrink-0"
            >
              <Minimize2 className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Controles no modo normal */}
      {!isFullscreen && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center gap-4 px-1">
            <button
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
              className="w-12 h-12 rounded-full bg-cyan-400 text-black flex items-center justify-center shrink-0"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 ml-0.5 fill-current" />}
            </button>
            <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden cursor-pointer" onClick={handleSeek}>
              <div className="h-full bg-cyan-400" style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} />
            </div>
            <span className="text-sm text-text-muted shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <button
              onClick={toggleFullscreen}
              disabled={!isPlayerReady}
              aria-label="Tela cheia"
              className="w-10 h-10 rounded-full bg-overlay-soft text-text-main border border-quantum-border flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => handleJump(-10)}
              className="px-4 py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main rounded-lg text-xs font-bold"
            >
              -10s
            </button>
            <button
              onClick={() => handleJump(10)}
              className="px-4 py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main rounded-lg text-xs font-bold"
            >
              +10s
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
