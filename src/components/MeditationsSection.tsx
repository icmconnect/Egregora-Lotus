import React, { useState, useEffect } from 'react';
import { PlayCircle, Headphones, X } from 'lucide-react';
import { subscribeVideoCovers } from '../lib/videoCovers';
import AudioPlayer from './AudioPlayer';

export interface MeditationItem {
  id: string;
  number: string;
  shortTitle: string;
  filename: string;
  youtubeId: string;
  duration: string;
  cover: string;
  innerCover: string;
}

const GALLERY_COVER = 'https://i.ibb.co/CKbxc1Mx/A-minimalist-line-art-illustration-of-seven-aligned-chakra-p.jpg';

export const MEDITATIONS: MeditationItem[] = [
  { id: '1', number: '01', shortTitle: 'Limpeza e Alinhamento dos Chakras', filename: 'capa-med-1.jpg', youtubeId: 'cgNLeOVvmC4', duration: '15 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/CKbxc1Mx/A-minimalist-line-art-illustration-of-seven-aligned-chakra-p.jpg' },
  { id: '2', number: '02', shortTitle: 'Desprogramação Celular', filename: 'capa-med-2.jpg', youtubeId: 'UaZ19LCeNt8', duration: '20 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/My4g11np/A-minimalist-line-art-illustration-of-a-DNA-double-helix-wit-1.jpg' },
  { id: '3', number: '03', shortTitle: 'Conexão com o Campo de Possibilidades', filename: 'capa-med-3.jpg', youtubeId: 'l2mQLo6L3bQ', duration: '18 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/bR5j3gv8/A-minimalist-line-art-illustration-of-infinite-parallel-univ.jpg' },
  { id: '4', number: '04', shortTitle: 'Bênção dos Centros de Energia', filename: 'capa-med-5.jpg', youtubeId: 'KKEBg-LN3Fk', duration: '20 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/nvtqgCC/A-minimalist-line-art-illustration-of-a-human-body-silhouett.jpg' },
  { id: '5', number: '05', shortTitle: 'Recondicionando o Corpo à Nova Mente', filename: 'capa-med-4.jpg', youtubeId: 'eqx6I7rzyFQ', duration: '18 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/y98L3z7/A-minimalist-line-art-illustration-of-a-meditating-figure-wi.jpg' },
  { id: '6', number: '06', shortTitle: 'Acessando o Quantum', filename: 'capa-med-6.jpg', youtubeId: 'H3LDdFL05cM', duration: '20 min', cover: GALLERY_COVER, innerCover: 'https://i.ibb.co/7Npy43fj/A-minimalist-line-art-illustration-of-a-portal-opening-in-co.jpg' },
  { id: '7', number: '07', shortTitle: 'Ativação da Glândula Pineal (Meditação Longa)', filename: 'capa-med-7.jpg', youtubeId: 'cgNLeOVvmC4', duration: '60 min', cover: 'https://res.cloudinary.com/omdvcma9/image/upload/v1790455580/med60.jpg', innerCover: 'https://res.cloudinary.com/omdvcma9/image/upload/v1790689978/gland-med.jpg' },
  { id: '8', number: '08', shortTitle: 'Criança Interior', filename: 'capa-med-8.jpg', youtubeId: 'Yv6iw7xL48Y', duration: '14 min', cover: 'https://res.cloudinary.com/omdvcma9/image/upload/v1790455580/crianca.jpg', innerCover: 'https://res.cloudinary.com/omdvcma9/image/upload/v1790689979/crianca-med.jpg' },
];

export default function MeditationsSection() {
  const [active, setActive] = useState<MeditationItem | null>(null);
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsubscribe = subscribeVideoCovers((covers) => {
      setCustomCovers(covers);
    });
    return () => unsubscribe();
  }, []);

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

              {(customCovers[med.filename] || med.cover) ? (
                <img 
                  src={customCovers[med.filename] || med.cover} 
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
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-2 bg-black/80 backdrop-blur-md" 
          onClick={() => setActive(null)}
        >
          <div 
            className="bg-quantum-card border border-quantum-border rounded-3xl p-2.5 max-w-[280px] w-full" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botão Fechar */}
            <div className="flex justify-end mb-2">
              <button 
                onClick={() => setActive(null)}
                className="w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Capa da Meditação */}
            <div 
              className="w-full rounded-xl overflow-hidden bg-quantum-bg mb-3" 
              style={{ aspectRatio: '1 / 1' }}
            >
              <img 
                src={active.innerCover || active.cover}
                alt={active.shortTitle}
                className="w-full h-full object-cover object-center"
              />
            </div>
            <h3 className="text-white font-semibold text-xs text-center mb-3">{active.shortTitle}</h3>

            {/* Player de Áudio */}
            <AudioPlayer 
              youtubeId={active.youtubeId} 
              title={active.shortTitle}
            />
          </div>
        </div>
      )}
    </div>
  );
}
