import React, { useEffect, useState } from 'react';
import { PlayCircle, Music2, X } from 'lucide-react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { AnimatePresence, motion } from 'motion/react';
import { formatSpotifyEmbedUrl } from '../lib/spotify';

interface SpotifyMeditation {
  id: string;
  title: string;
  description: string;
  cover: string;
  embedUrl: string;
}

export default function SpotifyMeditationsSection() {
  const [meditations, setMeditations] = useState<SpotifyMeditation[]>([]);
  const [active, setActive] = useState<SpotifyMeditation | null>(null);

  useEffect(() => {
    const ref = doc(db, 'app_config', 'spotify_meditations');
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setMeditations(data.items || []);
      }
    });
    return () => unsub();
  }, []);

  if (meditations.length === 0) {
    return (
      <div className="text-center py-12 text-text-muted text-sm border border-dashed border-quantum-border rounded-2xl bg-quantum-card/30">
        <Music2 className="w-8 h-8 text-gold-amber/40 mx-auto mb-2" />
        <p>Nenhuma meditação configurada ainda.</p>
        <p className="text-xs text-text-muted/70 mt-1">O administrador pode cadastrar novos episódios em /app/admin.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {meditations.map((med, index) => (
          <div
            key={med.id}
            onClick={() => {
              setActive(med);
            }}
            className="bg-quantum-card border border-quantum-border rounded-2xl p-4 hover:border-gold-amber/50 transition-all cursor-pointer group shadow-lg"
          >
            <div className="relative aspect-video rounded-xl overflow-hidden mb-3 bg-gradient-to-br from-gold-amber/20 via-quantum-card to-gold-amber/10">
              {/* Badge numérico */}
              <div className="absolute top-2 left-2 z-30 w-7 h-7 rounded-full bg-gold-amber text-quantum-bg font-bold text-xs flex items-center justify-center shadow-lg border-2 border-white/40">
                {index + 1}
              </div>

              <img
                src={med.cover || 'https://drive.google.com/uc?export=view&id=1V8bIRwKcS4INApiZGMYv2IFnB_fPDK-a'}
                alt={med.title}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://drive.google.com/uc?export=view&id=1V8bIRwKcS4INApiZGMYv2IFnB_fPDK-a';
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 relative z-10"
              />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <Music2 className="w-16 h-16 text-gold-amber/50" />
              </div>
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent flex items-center justify-center transition-colors z-20">
                <PlayCircle className="w-12 h-12 text-white group-hover:text-gold-amber transition-colors drop-shadow-lg" />
              </div>
            </div>
            <h3 className="text-sm font-bold text-text-main mb-1 line-clamp-2 group-hover:text-gold-amber transition-colors">
              {med.title}
            </h3>
            <p className="text-xs text-text-muted line-clamp-2 leading-relaxed">{med.description}</p>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-quantum-card border border-quantum-border rounded-2xl p-3 max-w-md w-full cursor-default shadow-2xl"
            >
              {/* Header minimalista — só título e fechar */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Music2 className="w-4 h-4 text-gold-amber shrink-0" />
                  <h3 className="font-bold text-text-main text-xs truncate">{active.title}</h3>
                </div>
                <button
                  onClick={() => setActive(null)}
                  aria-label="Fechar"
                  className="p-1.5 rounded-lg bg-overlay-soft hover:bg-overlay-medium text-text-main border border-quantum-border transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Player Spotify COMPACTO + MÁSCARA */}
              <div className="relative w-full rounded-xl overflow-hidden bg-[#121212]" style={{ height: 80 }}>
                {/* iframe do Spotify — base */}
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={formatSpotifyEmbedUrl(active.embedUrl)}
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  title={active.title}
                  style={{ border: 0 }}
                />

                {/* MÁSCARA com a capa do vídeo — cobre tudo exceto a faixa esquerda do play */}
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{
                    backgroundImage: `url(${active.cover || 'https://drive.google.com/uc?export=view&id=1V8bIRwKcS4INApiZGMYv2IFnB_fPDK-a'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    /* Furo: faixa fina esquerda (0-14% horizontal, 30-100% vertical) */
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 14% 100%, 14% 30%, 0 30%)',
                  }}
                />

                {/* Bloqueadores — impede cliques fora do play */}
                <div className="absolute inset-0 z-20 pointer-events-none">
                  {/* Faixa superior */}
                  <div className="absolute top-0 left-0 right-0 h-[30%] pointer-events-auto" onClick={(e) => e.preventDefault()} />
                  {/* Faixa inferior direita (de 14% até 100%) */}
                  <div className="absolute bottom-0 right-0 left-[14%] h-[70%] pointer-events-auto" onClick={(e) => e.preventDefault()} />
                </div>
              </div>

              <p className="text-[10px] text-text-muted text-center mt-2">
                Toque no play para ouvir.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
