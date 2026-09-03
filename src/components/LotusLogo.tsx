import React from 'react';

interface LotusLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  showText?: boolean;
  className?: string;
  animated?: boolean; // mapped to animate inside
}

export default function LotusLogo({
  size = 'md',
  showText = false,
  className = '',
  animated = false,
}: LotusLogoProps) {
  // Resolução de dimensões em pixels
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
        className={`relative flex items-center justify-center ${animated ? 'animate-pulse' : ''}`}
        style={{ width: pixelSize, height: pixelSize }}
      >
        {/* Glow de Fundo (Aura Quântica) */}
        <div 
          className="absolute inset-0 rounded-full blur-md opacity-50"
          style={{
            background: 'radial-gradient(circle, rgba(236,72,153,0.6) 0%, rgba(124,58,237,0.4) 60%, transparent 100%)'
          }}
        />

        {/* Desenho do Logo SVG em Geometria Sagrada */}
        <svg
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full relative z-10 drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]"
        >
          <defs>
            {/* Gradiente Dourado Central */}
            <linearGradient id="lotusGold" x1="100" y1="20" x2="100" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>

            {/* Gradiente Magenta Quântico */}
            <linearGradient id="lotusMagenta" x1="20" y1="50" x2="180" y2="170" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="50%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#BE185D" />
            </linearGradient>

            {/* Gradiente Violeta Profundo */}
            <linearGradient id="lotusViolet" x1="100" y1="40" x2="100" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="60%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
          </defs>

          {/* Halo Circular / Âncora do Campo */}
          <circle cx="100" cy="100" r="88" stroke="url(#lotusGold)" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
          <circle cx="100" cy="100" r="76" stroke="url(#lotusMagenta)" strokeWidth="1" opacity="0.3" />

          {/* Camada 1: Pétalas da Base (Externas Inferiores) */}
          <path
            d="M 25 125 C 20 155 70 170 100 170 C 130 170 180 155 175 125 C 150 145 115 145 100 145 C 85 145 50 145 25 125 Z"
            fill="url(#lotusViolet)"
            opacity="0.85"
          />

          {/* Camada 2: Pétalas Laterais Externas */}
          <path
            d="M 20 100 C 20 135 65 145 100 145 C 65 130 45 105 40 80 C 25 85 20 92 20 100 Z"
            fill="url(#lotusMagenta)"
            opacity="0.9"
          />
          <path
            d="M 180 100 C 180 135 135 145 100 145 C 135 130 155 105 160 80 C 175 85 180 92 180 100 Z"
            fill="url(#lotusMagenta)"
            opacity="0.9"
          />

          {/* Camada 3: Pétalas Intermediárias */}
          <path
            d="M 100 145 C 60 135 45 95 55 60 C 70 90 85 115 100 130 C 115 115 130 90 145 60 C 155 95 140 135 100 145 Z"
            fill="url(#lotusViolet)"
          />

          {/* Camada 4: Pétalas Internas Douradas/Magenta */}
          <path
            d="M 100 135 C 75 120 68 85 75 45 C 88 75 95 98 100 110 C 105 98 112 75 125 45 C 132 85 125 120 100 135 Z"
            fill="url(#lotusMagenta)"
          />

          {/* Camada 5: Pétala Central Dourada (Chakra Coronário / Luz Principal) */}
          <path
            d="M 100 30 C 88 65 92 100 100 120 C 108 100 112 65 100 30 Z"
            fill="url(#lotusGold)"
          />

          {/* Núcleo de Frequência (Estrela Central de 4 Pontas) */}
          <path
            d="M 100 75 L 103 90 L 118 93 L 103 96 L 100 111 L 97 96 L 82 93 L 97 90 Z"
            fill="#FFFFFF"
            className="drop-shadow-[0_0_8px_#FFF]"
          />
        </svg>
      </div>

      {/* Tipografia da Marca (Opcional) */}
      {showText && (
        <span className="font-bold tracking-tight text-white font-display text-xl">
          Égrégora <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-300 to-amber-300">Lotus</span>
        </span>
      )}
    </div>
  );
}
