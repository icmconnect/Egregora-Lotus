import React from 'react';

interface LotusLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  showText?: boolean;
  className?: string;
  animated?: boolean;
}

export default function LotusLogo({
  size = 'md',
  showText = false,
  className = '',
  animated = false,
}: LotusLogoProps) {
  const sizeMap: Record<string, number> = {
    sm: 32,
    md: 44,
    lg: 60,
    xl: 80,
  };

  const pixelSize = typeof size === 'number' ? size : sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div 
        className={`relative flex items-center justify-center text-gold-amber ${animated ? 'animate-pulse' : ''}`}
        style={{ width: pixelSize, height: pixelSize }}
      >
        <div 
          className="absolute inset-0 rounded-full blur-sm opacity-30"
          style={{
            background: 'radial-gradient(circle, rgba(212,175,55,0.4) 0%, rgba(139,92,246,0.2) 60%, transparent 100%)'
          }}
        />
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-gold-amber relative z-10">
          <path d="M12 2C11 5 9 6.5 9 9c0 1.5 1 3 3 3s3-1.5 3-3c0-2.5-2-4-3-7z" fill="currentColor" opacity="0.95"/>
          <path d="M6 6c-.5 3 0 5 1.5 6.5C8.5 13.5 10 14 12 14s3.5-.5 4.5-1.5C18 11 18.5 9 18 6c-2 1-3.5 2-4 3.5C13.5 8 13 7 12 6c-1 1-1.5 2-2 3.5C9.5 8 8 7 6 6z" fill="currentColor" opacity="0.75"/>
          <path d="M2 12c1 4 4 7 8 8-1.5-2-2-4-2-6-2 0-4-1-6-2z" fill="currentColor" opacity="0.55"/>
          <path d="M22 12c-1 4-4 7-8 8 1.5-2 2-4 2-6 2 0 4-1 6-2z" fill="currentColor" opacity="0.55"/>
        </svg>
      </div>
      {showText && (
        <span className="font-bold tracking-tight text-text-main font-display text-xl">
          Egrégora <span className="text-gold-amber">Lotus</span>
        </span>
      )}
    </div>
  );
}
