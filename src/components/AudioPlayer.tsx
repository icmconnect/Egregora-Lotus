import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface AudioPlayerProps {
  youtubeId: string;
  title?: string;
}

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: (() => void) | undefined;
  }
}

export default function AudioPlayer({ youtubeId }: AudioPlayerProps) {
  const playerRef = useRef<any>(null);
  const ytDivRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const initPlayer = () => {
      if (!ytDivRef.current) return;
      playerRef.current = new window.YT.Player(ytDivRef.current, {
        videoId: youtubeId,
        playerVars: {
          controls: 0,
          rel: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          modestbranding: 1,
        },
        events: {
          onReady: (e: any) => setDuration(e.target.getDuration()),
          onStateChange: (e: any) => setIsPlaying(e.data === 1),
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      if (!document.getElementById('yt-iframe-api')) {
        const tag = document.createElement('script');
        tag.id = 'yt-iframe-api';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    const interval = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime() || 0);
        const d = playerRef.current.getDuration();
        if (d && d > 0) setDuration(d);
      }
    }, 500);

    return () => {
      clearInterval(interval);
      if (playerRef.current && playerRef.current.destroy) playerRef.current.destroy();
    };
  }, [youtubeId]);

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
  };

  const formatTime = (s: number) => {
    if (!s || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-2 bg-quantum-elevated rounded-xl px-2 py-1.5 border border-quantum-border">
      <div ref={ytDivRef} className="hidden" />

      <button onClick={togglePlay}
        className="w-8 h-8 rounded-full bg-gold-amber text-quantum-bg flex items-center justify-center shrink-0">
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>

      <div onClick={handleSeek}
        className="flex-1 h-1 bg-quantum-bg rounded-full cursor-pointer relative group">
        <div className="h-full bg-gold-amber rounded-full"
          style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }} />
      </div>

      <span className="text-[10px] text-text-muted font-mono shrink-0 tabular-nums">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
}
