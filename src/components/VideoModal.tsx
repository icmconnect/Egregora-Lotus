import React, { useEffect, useRef, useState } from 'react';
import { X, Play, Pause, Maximize2, Minimize2 } from 'lucide-react';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
  title: string;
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

export default function VideoModal({ isOpen, onClose, videoUrl, title }: VideoModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);

  const videoId = (() => {
    const m = videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return m ? m[1] : '';
  })();

  const toggleFullscreen = () => {
    setIsFullscreen(prev => !prev);
  };

  // Sinalizar modal de vídeo aberto para ocultar botões flutuantes
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('video-modal-open');
      return () => {
        document.body.classList.remove('video-modal-open');
      };
    }
  }, [isOpen]);

  // Bloquear scroll do body em fullscreen
  useEffect(() => {
    document.body.style.overflow = isFullscreen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isFullscreen]);

  // ESC para sair
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isFullscreen]);

  // Redimensionar player ao entrar/sair fullscreen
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
      } catch {}
    }, 300);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // Listener de resize/rotação
  useEffect(() => {
    if (!isFullscreen) return;
    const handleResize = () => {
      setTimeout(() => {
        try {
          if (playerRef.current?.setSize) {
            playerRef.current.setSize(window.innerWidth, window.innerHeight);
          }
        } catch {}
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
    if (!isOpen || !videoId) return;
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
          console.warn('[Player] Erro ao destruir player antigo no modal:', e);
        }
        playerRef.current = null;
      }

      // 🔴 LIMPAR CONTAINER E CRIAR NOVO
      playerContainerRef.current.innerHTML = '';
      const inner = document.createElement('div');
      inner.id = `yt-modal-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      playerContainerRef.current.appendChild(inner);

      playerRef.current = new YT.Player(inner.id, {
        videoId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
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
        },
        events: {
          onReady: (e: any) => {
            if (cancelled) return;
            setIsPlayerReady(true);
            e.target.playVideo();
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
          console.warn('[Player] Erro ao destruir no cleanup do modal:', e);
        }
        playerRef.current = null;
      }
    };
  }, [isOpen, videoId]);

  const togglePlay = () => {
    if (!playerRef.current) return;
    try {
      if (isPlaying) playerRef.current.pauseVideo();
      else playerRef.current.playVideo();
    } catch {}
  };

  if (!isOpen) return null;

  // UM ÚNICO return com classes condicionais — SEM PORTAL
  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[99999] bg-black"
          : "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
      }
    >
      <div
        className={
          isFullscreen
            ? "w-full h-full bg-black relative"
            : "bg-quantum-card border border-quantum-border rounded-3xl p-4 md:p-8 max-w-4xl w-full shadow-2xl"
        }
      >
        {/* Header — só no modo normal */}
        {!isFullscreen && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-text-main text-base truncate">{title}</h3>
            <button
              onClick={onClose}
              aria-label="Fechar"
              className="p-2 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Container do vídeo */}
        <div
          ref={containerRef}
          className={
            isFullscreen
              ? "absolute inset-0 w-full h-full bg-black overflow-hidden"
              : "relative w-full overflow-hidden rounded-2xl bg-black"
          }
          style={isFullscreen ? undefined : { aspectRatio: '16/9' }}
        >
          <div ref={playerContainerRef} className="absolute inset-0 w-full h-full overflow-hidden" />
          <div className="absolute inset-0 z-10" onClick={(e) => e.stopPropagation()} />

          {/* Barra preta só no modo normal (cobre logo YouTube) */}
          {!isFullscreen && (
            <div className="absolute bottom-0 left-0 right-0 bg-black z-10 h-[9%]" />
          )}
        </div>

        {/* Botão X em fullscreen */}
        {isFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Fechar tela cheia"
            className="absolute right-4 z-30 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-sm"
            style={{ top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Controles */}
        <div
          className={
            isFullscreen
              ? "absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/80 to-transparent flex items-center gap-3"
              : "mt-3 flex items-center gap-4 px-1"
          }
          style={isFullscreen ? { paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)' } : undefined}
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
            className="w-12 h-12 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black flex items-center justify-center shadow-lg shrink-0"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
          </button>
          <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div className="h-full bg-cyan-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className={`text-xs font-mono shrink-0 ${isFullscreen ? 'text-white' : 'text-text-muted'}`}>
            {Math.round(progress)}%
          </span>
          <button
            type="button"
            onClick={toggleFullscreen}
            disabled={!isPlayerReady}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 disabled:opacity-50 ${
              isFullscreen
                ? 'bg-white/10 text-white'
                : 'bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border'
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
