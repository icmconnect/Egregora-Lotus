const svg = `<svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="lotusGold" x1="100" y1="20" x2="100" y2="180" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FDE047" />
      <stop offset="50%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <linearGradient id="lotusMagenta" x1="20" y1="50" x2="180" y2="170" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F472B6" />
      <stop offset="50%" stop-color="#EC4899" />
      <stop offset="100%" stop-color="#BE185D" />
    </linearGradient>
    <linearGradient id="lotusViolet" x1="100" y1="40" x2="100" y2="190" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#C084FC" />
      <stop offset="60%" stop-color="#8B5CF6" />
      <stop offset="100%" stop-color="#5B21B6" />
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="88" stroke="url(#lotusGold)" stroke-width="1.5" stroke-dasharray="4 4" opacity="0.4" />
  <circle cx="100" cy="100" r="76" stroke="url(#lotusMagenta)" stroke-width="1" opacity="0.3" />
  <path d="M 25 125 C 20 155 70 170 100 170 C 130 170 180 155 175 125 C 150 145 115 145 100 145 C 85 145 50 145 25 125 Z" fill="url(#lotusViolet)" opacity="0.85" />
  <path d="M 20 100 C 20 135 65 145 100 145 C 65 130 45 105 40 80 C 25 85 20 92 20 100 Z" fill="url(#lotusMagenta)" opacity="0.9" />
  <path d="M 180 100 C 180 135 135 145 100 145 C 135 130 155 105 160 80 C 175 85 180 92 180 100 Z" fill="url(#lotusMagenta)" opacity="0.9" />
  <path d="M 100 145 C 60 135 45 95 55 60 C 70 90 85 115 100 130 C 115 115 130 90 145 60 C 155 95 140 135 100 145 Z" fill="url(#lotusViolet)" />
  <path d="M 100 135 C 75 120 68 85 75 45 C 88 75 95 98 100 110 C 105 98 112 75 125 45 C 132 85 125 120 100 135 Z" fill="url(#lotusMagenta)" />
  <path d="M 100 30 C 88 65 92 100 100 120 C 108 100 112 65 100 30 Z" fill="url(#lotusGold)" />
  <path d="M 100 75 L 103 90 L 118 93 L 103 96 L 100 111 L 97 96 L 82 93 L 97 90 Z" fill="#FFFFFF" />
</svg>`;
console.log("data:image/svg+xml," + encodeURIComponent(svg));
