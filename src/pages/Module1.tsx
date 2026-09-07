import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BrainCircuit, Fingerprint, Play, ShieldAlert, LockOpen, PlayCircle, Image as ImageIcon } from 'lucide-react';
import { EchoTestAlert } from '../components/EchoTestAlert';
import VideoModal from '../components/VideoModal';

export default function Module1() {
  const { state, updateEchoTest, unlockModule, userProfile } = useAppContext();
  const [activeTab, setActiveTab] = useState<'oracle' | 'metacognition'>('oracle');
  const [egoPattern, setEgoPattern] = useState(state.latestEchoTest?.egoResistancePattern || '');
  const [counterCommand, setCounterCommand] = useState(state.latestEchoTest?.counterAttackCommand || '');
  const [selectedTimes, setSelectedTimes] = useState<string[]>(state.latestEchoTest?.scheduledTimes || []);
  const [activeVideo, setActiveVideo] = useState<{url: string, title: string} | null>(null);
  const [customCovers, setCustomCovers] = useState<Record<string, string>>({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('quantum_video_covers') || '{}');
      setCustomCovers(saved);
    } catch (e) {
      console.warn('Erro ao ler capas customizadas:', e);
    }
  }, []);

  const formatYouTubeEmbedUrl = (url: string): string => {
    if (!url) return '';
    if (url.includes('youtube.com/embed/')) return url;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    return match ? `https://www.youtube.com/embed/${match[1]}` : url;
  };

  const getThumbnail = (id: number) => {
    const specificKey = `capa-aula-${id}.jpg`;
    if (customCovers[specificKey]) return customCovers[specificKey];
    if (customCovers['capa-video.jpg']) return customCovers['capa-video.jpg'];
    return '/capa-video.jpg';
  };

  const moduleVideos = [
    { id: 1, title: "Aula 1 - O funcionamento do cérebro", url: "https://youtu.be/TYQ2M8LNgw8" },
    { id: 2, title: "Aula 2 - Sistema Nervoso Regulado", url: "https://youtu.be/OhkPOQJU-3Q" },
    { id: 3, title: "Aula 3 - Crenças Limitantes", url: "https://youtu.be/7W4VcxpViuQ" },
    { id: 4, title: "Aula 4 - Identidade e Emoção", url: "https://youtu.be/z6hh5xLY0aw" },
    { id: 5, title: "Aula 5 - Mente e Intenção", url: "https://youtu.be/Jw5HNGKfo0E" },
    { id: 6, title: "Aula 6 - Lei da Atração Aplicada", url: "https://youtu.be/4bi6Iy4PE_4" }
  ];

  const handleSaveMetacognition = () => {
    updateEchoTest({
      active: true,
      egoResistancePattern: egoPattern,
      counterAttackCommand: counterCommand,
      scheduledTimes: selectedTimes,
      history: state.latestEchoTest?.history || []
    });
    alert('Configuração de Metacognição salva com sucesso!');
  };

  const toggleTime = (time: string) => {
    if (selectedTimes.includes(time)) {
      setSelectedTimes(selectedTimes.filter(t => t !== time));
    } else {
      setSelectedTimes([...selectedTimes, time]);
    }
  };

  const handleUnlockNext = async () => {
    await unlockModule(2);
    alert('Módulo 2 desbloqueado com sucesso! Acesse pelo menu lateral.');
  };

  const isUnlocked = (userProfile?.unlockedModule || 1) >= 2;
  const isMasterAdmin = userProfile?.email === 'gustavomacedo.consultor@gmail.com' || 
                        userProfile?.email === 'nataliacontilo@gmail.com' || 
                        userProfile?.role === 'admin' || 
                        userProfile?.isAdmin === true;

  return (
    <div className="space-y-6">
      <header className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-neon-cyan mb-2">Módulo 1: Desbloqueio Biológico</h1>
          <p className="text-text-muted">Aprenda sobre a linguagem do corpo, crenças limitantes e regulação do sistema nervoso.</p>
        </div>
        {isMasterAdmin && (
          <Link
            to="/app/admin?tab=covers"
            className="self-start md:self-auto inline-flex items-center gap-2 bg-neon-cyan/10 hover:bg-neon-cyan/20 border border-neon-cyan/40 text-neon-cyan text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm"
          >
            <ImageIcon className="w-4 h-4" />
            <span>Gerenciar Capas das Aulas (Admin)</span>
          </Link>
        )}
      </header>
      
      {/* Video Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {moduleVideos.map((video) => (
          <div 
            key={video.id}
            onClick={() => setActiveVideo({ url: formatYouTubeEmbedUrl(video.url), title: video.title })}
            className="bg-quantum-card border border-quantum-border p-3 rounded-2xl flex items-center gap-4 cursor-pointer hover:border-neon-cyan/50 transition-colors group"
          >
            <div className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-black/60 border border-white/10">
              <img 
                src={getThumbnail(video.id)} 
                alt={video.title} 
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  if (!target.src.endsWith('/capa-video.jpg')) {
                    target.src = '/capa-video.jpg';
                  }
                }}
              />
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                <PlayCircle className="text-white w-6 h-6 group-hover:text-neon-cyan transition-colors drop-shadow" />
              </div>
            </div>
            <div className="flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neon-cyan/90 block mb-1">Aula {video.id}</span>
              <h3 className="text-sm font-bold text-white leading-snug group-hover:text-neon-cyan transition-colors">{video.title}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-quantum-card p-6 rounded-2xl shadow-xl border border-quantum-border space-y-6">
        <h2 className="text-xl font-bold text-neon-cyan">Configuração do Teste do Eco</h2>
        <p className="text-text-muted text-sm">Monitore e contra-ataque suas crenças limitantes ao longo do dia.</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1">Padrão de Resistência do Ego (Crença limitante)</label>
            <input 
              type="text" 
              value={egoPattern}
              onChange={(e) => setEgoPattern(e.target.value)}
              className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-neon-cyan transition-colors"
              placeholder="Ex: Eu não sou bom o suficiente..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1">Comando de Contra-Ataque (Nova verdade)</label>
            <input 
              type="text" 
              value={counterCommand}
              onChange={(e) => setCounterCommand(e.target.value)}
              className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-neon-cyan transition-colors"
              placeholder="Ex: Eu sou capaz e construo minha realidade."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-2">Horários de Disparo (Notificações)</label>
            <div className="flex flex-wrap gap-2">
              {['09:00', '12:00', '15:00', '18:00', '21:00'].map(time => (
                <button
                  key={time}
                  onClick={() => toggleTime(time)}
                  className={`px-3 py-1 rounded-lg text-sm border transition-all ${
                    selectedTimes.includes(time) 
                      ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan' 
                      : 'bg-quantum-bg border-quantum-border text-text-muted hover:border-text-muted'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSaveMetacognition}
            className="w-full sm:w-auto mt-4 px-6 py-3 bg-[var(--color-neon-cyan)] text-quantum-bg font-bold rounded-xl font-bold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            Ativar Metacognição
          </button>
        </div>
        
        <EchoTestAlert />
      </div>

      {/* Unlock Module 2 Button */}
      <div className="mt-8 pt-8 border-t border-quantum-border flex flex-col items-center">
        {!isUnlocked ? (
          <button
            onClick={handleUnlockNext}
            className="px-8 py-4 bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)] font-bold rounded-2xl hover:bg-opacity-90 transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:scale-105 active:scale-95"
          >
            <LockOpen className="w-5 h-5" />
            Concluir Módulo 1 e Desbloquear Módulo 2
          </button>
        ) : (
          <p className="text-emerald-400 font-bold flex items-center gap-2">
            <LockOpen className="w-4 h-4" /> Módulo 2 Desbloqueado!
          </p>
        )}
      </div>

      <VideoModal 
        isOpen={!!activeVideo} 
        onClose={() => setActiveVideo(null)} 
        videoUrl={activeVideo?.url || ''} 
        title={activeVideo?.title || ''} 
      />
    </div>
  );
}
