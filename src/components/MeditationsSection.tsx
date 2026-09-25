import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PlayCircle, Headphones, X, Play, Pause } from 'lucide-react';
import { subscribeVideoCovers } from '../lib/videoCovers';

declare global {
  interface Window { YT: any; onYouTubeIframeAPIReady: () => void; }
}

export interface MeditationItem {
  id: string;
  number: string;
  shortTitle: string;
  filename: string;
  youtubeId: string;
  duration: string;
  defaultCover?: string;
}

export const MEDITATIONS: MeditationItem[] = [
  { id: '1', number: '01', shortTitle: 'Limpeza e Alinhamento dos Chakras', filename: 'capa-med-1.jpg', youtubeId: 'cgNLeOVvmC4', duration: '15 min', defaultCover: 'https://i.ibb.co/CKbxc1Mx/A-minimalist-line-art-illustration-of-seven-aligned-chakra-p.jpg' },
  { id: '2', number: '02', shortTitle: 'Desprogramação Celular', filename: 'capa-med-2.jpg', youtubeId: 'UaZ19LCeNt8', duration: '20 min', defaultCover: 'https://i.ibb.co/My4g11np/A-minimalist-line-art-illustration-of-a-DNA-double-helix-wit-1.jpg' },
  { id: '3', number: '03', shortTitle: 'Conexão com o Campo de Possibilidades', filename: 'capa-med-3.jpg', youtubeId: 'l2mQLo6L3bQ', duration: '18 min', defaultCover: 'https://i.ibb.co/bR5j3gv8/A-minimalist-line-art-illustration-of-infinite-parallel-univ.jpg' },
  { id: '4', number: '04', shortTitle: 'Bênção dos Centros de Energia', filename: 'capa-med-5.jpg', youtubeId: 'KKEBg-LN3Fk', duration: '20 min', defaultCover: 'https://i.ibb.co/nvtqgCC/A-minimalist-line-art-illustration-of-a-human-body-silhouett.jpg' },
  { id: '5', number: '05', shortTitle: 'Recondicionando o Corpo à Nova Mente', filename: 'capa-med-4.jpg', youtubeId: 'eqx6I7rzyFQ', duration: '18 min', defaultCover: 'https://i.ibb.co/y98L3z7/A-minimalist-line-art-illustration-of-a-meditating-figure-wi.jpg' },
  { id: '6', number: '06', shortTitle: 'Acessando o Quantum', filename: 'capa-med-6.jpg', youtubeId: 'H3LDdFL05cM', duration: '20 min', defaultCover: 'https://i.ibb.co/7Npy43fj/A-minimalist-line-art-illustration-of-a-portal-opening-in-co.jpg' },
  { id: '7', number: '07', shortTitle: 'Ativação da Glândula Pineal (Meditação Longa)', filename: 'capa-med-7.jpg', youtubeId: 'cgNLeOVvmC4', duration: '60 min', defaultCover: 'https://i.ibb.co/TMqZ24p1/A-minimalist-line-art-illustration-of-a-human-head-with-a-gl.jpg' },
  { id: '8', number: '08', shortTitle: 'Criança Interior', filename: 'capa-med-8.jpg', youtubeId: 'Yv6iw7xL48Y', duration: '14 min', defaultCover: 'https://i.ibb.co/L9Hw3Y2d/A-minimalist-line-art-illustration-of-a-child-silhouette-i.jpg' },
];
// ... (rest of the code)

let ytApiPromise: Promise<any> | null = null;
function loadYouTubeAPI(): Promise<any> {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    if (window.YT?.Player) { resolve(window.YT); return; }
    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(tag);
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); resolve(window.YT); };
  });
  return ytApiPromise;
}

function formatTime(sec: number): string {
  if (!sec || isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function MeditationsSection() {
  const [active, setActive] = useState<MeditationItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [formattedTime, setFormattedTime] = useState('00:00');
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    const unsubscribe = subscribeVideoCovers((covers) => {
      setCustomCovers(covers);
    });
    return () => unsubscribe();
  }, []);

  // Cleanup ao fechar
  useEffect(() => {
    if (!active) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      try { playerRef.current?.destroy?.(); } catch {}
      playerRef.current = null;
      setIsPlaying(false);
      setProgress(0);
      setFormattedTime('00:00');
    }
  }, [active]);

  // Init YouTube player
  useEffect(() => {
    if (!active || !playerContainerRef.current) return;
    let cancelled = false;

    const setup = async () => {
      const YT = await loadYouTubeAPI();
      if (cancelled || !playerContainerRef.current) return;

      playerContainerRef.current.innerHTML = '';
      const inner = document.createElement('div');
      inner.id = `yt-med-${Date.now()}`;
      playerContainerRef.current.appendChild(inner);

      playerRef.current = new YT.Player(inner.id, {
        videoId: active.youtubeId,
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
          origin: window.location.origin,
        },
        events: {
          onReady: (e: any) => {
            e.target.playVideo();
            setIsPlaying(true);
            if (intervalRef.current) clearInterval(intervalRef.current);
            intervalRef.current = setInterval(() => {
              try {
                const t = e.target.getCurrentTime?.() || 0;
                const d = e.target.getDuration?.() || 0;
                setFormattedTime(formatTime(t));
                if (d > 0) setProgress((t / d) * 100);
              } catch {}
            }, 500);
          },
          onStateChange: (e: any) => {
            setIsPlaying(e.data === 1);
          },
        },
      });
    };

    setup();
    return () => { cancelled = true; };
  }, [active]);

  const togglePlay = () => {
    if (!playerRef.current) return;
    try {
      if (isPlaying) playerRef.current.pauseVideo();
      else playerRef.current.playVideo();
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MEDITATIONS.map((med) => (
          <div
            key={med.id}
            onClick={() => setActive(med)}
            className="bg-quantum-card border border-quantum-border rounded-3xl p-5 hover:border-gold-amber/50 transition-all cursor-pointer group shadow-lg"
          >
            <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 bg-gradient-to-br from-quantum-bg via-quantum-card to-quantum-bg border border-quantum-border">
              <div className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-gold-amber text-quantum-bg font-bold text-xs flex items-center justify-center shadow-lg">
                {med.number}
              </div>
              <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] font-mono text-white/90 border border-white/10 flex items-center gap-1">
                <Headphones className="w-3 h-3 text-gold-amber" />
                <span>{med.duration}</span>
              </div>

              {(customCovers[med.filename] || med.defaultCover) ? (
                <img 
                  src={customCovers[med.filename] || med.defaultCover} 
                  alt={med.shortTitle} 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                    const fallback = (e.target as HTMLElement).nextElementSibling as HTMLElement;
                    if (fallback) fallback.classList.remove('hidden');
                  }}
                />
              ) : null}
              <div className={`w-full h-full flex items-center justify-center ${(customCovers[med.filename] || med.defaultCover) ? 'hidden' : ''}`}>
                <Headphones className="w-16 h-16 text-gold-amber/30" />
              </div>

              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-gold-amber/90 group-hover:bg-gold-amber text-quantum-bg flex items-center justify-center shadow-xl group-hover:scale-110 transition-all">
                  <PlayCircle className="w-7 h-7 fill-current" />
                </div>
              </div>
            </div>
            <h3 className="text-base font-bold text-text-main group-hover:text-gold-amber transition-colors leading-snug">
              {med.shortTitle}
            </h3>
          </div>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md" onClick={() => setActive(null)}>
          <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-xl bg-quantum-bg border border-quantum-border flex items-center justify-center shrink-0">
                {customCovers[active.filename] ? (
                  <img src={customCovers[active.filename]} alt={active.shortTitle} className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <Headphones className="w-6 h-6 text-gold-amber" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gold-amber mb-0.5">Meditação {active.number}</p>
                <h3 className="text-sm font-bold text-text-main truncate">{active.shortTitle}</h3>
              </div>
              <button onClick={() => setActive(null)} className="p-2 rounded-xl bg-overlay-soft text-text-muted">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Iframe oculto — 1x1px fora da tela */}
            <div style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none', top: -9999, left: -9999, overflow: 'hidden' }}>
              <div ref={playerContainerRef} />
            </div>

            {/* Controles custom */}
            <div className="flex items-center gap-3 p-3 bg-quantum-bg rounded-xl border border-quantum-border">
              <button onClick={togglePlay} className="w-11 h-11 rounded-full bg-cyan-400 hover:bg-cyan-300 text-black flex items-center justify-center shrink-0">
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
              </button>
              <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-cyan-400 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-xs font-mono text-text-muted shrink-0">{formattedTime}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
