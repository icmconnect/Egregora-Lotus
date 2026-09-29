import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioPlayerProps {
  youtubeId: string;
  title?: string;
}

export default function AudioPlayer({ youtubeId }: AudioPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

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
    }, 500);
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

  const togglePlay = () => isPlaying ? sendCommand('pauseVideo') : sendCommand('playVideo');

  const formatTime = (s: number) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 bg-quantum-elevated rounded-xl px-4 py-2 border border-quantum-border">
      {/* iframe oculto */}
      <iframe
        ref={iframeRef}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?enablejsapi=1&controls=0&rel=0&modestbranding=1&playsinline=1&origin=${typeof window !== 'undefined' ? window.location.origin : ''}`}
        title="Áudio"
        className="absolute w-1 h-1 opacity-0 pointer-events-none"
        allow="autoplay; encrypted-media"
      />

      <button 
        onClick={togglePlay}
        className="w-10 h-10 rounded-full bg-gold-amber text-quantum-bg flex items-center justify-center shrink-0 hover:opacity-90"
      >
        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div className="w-full h-1 bg-quantum-bg rounded-full overflow-hidden">
          <div 
            className="h-full bg-gold-amber rounded-full transition-all"
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>
        <span className="text-xs text-text-muted font-mono tabular-nums">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    </div>
  );
}
