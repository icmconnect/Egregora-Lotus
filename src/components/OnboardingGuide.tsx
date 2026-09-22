import React, { useState, useEffect } from 'react';
import { 
  Target, 
  PieChart, 
  Activity, 
  Fingerprint, 
  BrainCircuit, 
  Play, 
  ArrowRight, 
  CheckCircle2, 
  X, 
  Video, 
  Link as LinkIcon, 
  Sparkles, 
  BookOpen, 
  Headphones, 
  Compass, 
  Settings,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import LifeWheel from './LifeWheel';
import QuantumVideoPlayer from './QuantumVideoPlayer';
import { useAppContext } from '../context/AppContext';

function formatYouTubeEmbedUrl(url: string): string {
  if (!url) return 'https://www.youtube.com/embed/qeBZ6Y4kja8';
  const trimmed = url.trim();
  if (trimmed.includes('youtube.com/embed/')) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
    /youtube\.com\/live\/([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return trimmed;
}

export default function OnboardingGuide() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const { state, updatePersonaA, updatePersonaB, isMasterAdmin } = useAppContext();

  // YouTube Video hosting / URL configuration
  const [videoUrl, setVideoUrl] = useState(() => {
    const saved = localStorage.getItem('egregora_welcome_video_url');
    if (saved && !saved.includes('jfKfPfyJRdk')) {
      return saved;
    }
    return 'https://www.youtube.com/embed/qeBZ6Y4kja8';
  });
  const [showVideoConfig, setShowVideoConfig] = useState(false);
  const [tempVideoUrl, setTempVideoUrl] = useState(videoUrl);
  const [savedUrlMsg, setSavedUrlMsg] = useState(false);

  // Emocional filter state
  const [selectedVices, setSelectedVices] = useState<string[]>([]);
  const vicesList = [
    "Necessidade de Aprovação Externa (Medo do julgamento e anulação dos desejos)",
    "Necessidade de Estar Certo (Vício no conflito e inflexibilidade intelectual)",
    "Vitimização e Culpa (Buscar justificativas externas para a paralisação)",
    "Culpa e Auto-punição (Sensação constante de inadequação e autossabotagem)",
    "Medo do Acontecimento Futuro (Viver projetando cenários catastróficos)",
    "Perfeccionismo Paralisante (Padrão inalcançável para evitar críticas)",
    "Necessidade de Reconhecimento (Dependência de elogios e status)",
    "Reatividade e Raiva Pulsante (Descarga de cortisol e impaciência)",
    "Insegurança e Rejeição (Pressupor rejeição gerando isolamento)",
    "Escassez e Medo da Falta (Foco obsessivo no que está faltando)"
  ];

  // Auto-open on entry from landing/login or first session visit
  useEffect(() => {
    const hasSeenThisSession = sessionStorage.getItem('egregora_welcome_guide_seen');
    if (!hasSeenThisSession) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        sessionStorage.setItem('egregora_welcome_guide_seen', 'true');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  // Global listener for menu click
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setCurrentStep(0);
    };

    window.addEventListener('open-onboarding-guide', handleOpen);
    return () => {
      window.removeEventListener('open-onboarding-guide', handleOpen);
    };
  }, []);

  const handleSaveVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatYouTubeEmbedUrl(tempVideoUrl);
    setVideoUrl(formatted);
    localStorage.setItem('egregora_welcome_video_url', formatted);
    setSavedUrlMsg(true);
    setTimeout(() => {
      setSavedUrlMsg(false);
      setShowVideoConfig(false);
    }, 1200);
  };

  const handleComplete = () => {
    // Generates the initial Persona A based on selected vices
    if (selectedVices.length > 0) {
      updatePersonaA({
        ...state.personaA,
        narrative: `Identidade marcada por: ${selectedVices.join(', ')}`
      });
      // Set a generic target
      updatePersonaB({
        ...state.personaB,
        narrative: 'Identidade Abundante e Alinhada com o Todo'
      });
    }

    localStorage.setItem('egregora_onboarding_completed', 'true');
    sessionStorage.setItem('egregora_welcome_guide_seen', 'true');
    setIsOpen(false);
  };

  const handleViceToggle = (vice: string) => {
    if (selectedVices.includes(vice)) {
      setSelectedVices(selectedVices.filter(v => v !== vice));
    } else {
      if (selectedVices.length < 3) {
        setSelectedVices([...selectedVices, vice]);
      }
    }
  };

  const steps = [
    {
      id: 'video1',
      title: 'Bem-vindo(a) à Egrégora Lotus',
      subtitle: 'Visão Geral dos 4 Módulos da Sua Transformação',
      content: (
        <div className="space-y-4">
          {/* YouTube Video Player */}
          <div className="rounded-2xl overflow-hidden border border-quantum-border shadow-2xl">
            <QuantumVideoPlayer 
              key={`welcome-video-${videoUrl}`}
              videoUrl={videoUrl}
              title="Vídeo de Boas-Vindas da Egrégora"
            />
          </div>

          {/* Option to customize/host YouTube video */}
          <div className="pt-1">
            {!showVideoConfig ? (
              <div className="flex items-center justify-between">
                <p className="text-xs text-text-muted">
                  Assista ao vídeo oficial de boas-vindas com a mentora Natalia.
                </p>
                <button
                  type="button"
                  onClick={() => setShowVideoConfig(true)}
                  className="text-[11px] font-bold text-neon-cyan hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <LinkIcon className="w-3 h-3" />
                  Hospedar / Alterar Vídeo
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveVideoUrl} className="p-3 bg-black/40 border border-white/10 rounded-xl space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between text-xs text-white">
                  <span className="font-bold flex items-center gap-1.5 text-neon-cyan">
                    <Video className="w-3.5 h-3.5" />
                    Link do Vídeo do YouTube
                  </span>
                  <button 
                    type="button" 
                    onClick={() => setShowVideoConfig(false)}
                    className="text-white/40 hover:text-white text-[11px]"
                  >
                    Cancelar
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://www.youtube.com/watch?v=... ou https://youtu.be/..."
                    value={tempVideoUrl}
                    onChange={(e) => setTempVideoUrl(e.target.value)}
                    className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-neon-cyan/50 font-mono"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-neon-cyan text-black hover:bg-neon-cyan/90 font-bold rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer"
                  >
                    {savedUrlMsg ? <Check className="w-3.5 h-3.5" /> : 'Salvar'}
                  </button>
                </div>
                <p className="text-[10px] text-white/50">Aceita links comuns do YouTube (watch?v=...) ou links de incorporação (embed).</p>
              </form>
            )}
          </div>

          {/* Modules Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <div className="p-3 bg-quantum-card border border-quantum-border rounded-xl">
              <div className="flex items-center gap-2 mb-1 text-neon-cyan text-xs font-bold">
                <BrainCircuit className="w-3.5 h-3.5" />
                <span>Módulo 1: Desbloqueio Biológico</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Mapeamento das crenças da Persona A e desarme de gatilhos corporais.
              </p>
            </div>

            <div className="p-3 bg-quantum-card border border-quantum-border rounded-xl">
              <div className="flex items-center gap-2 mb-1 text-violet-purple text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Módulo 2: Reconfiguração do Campo</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Ressignificação da linha do tempo e transmutação de memórias limitantes.
              </p>
            </div>

            <div className="p-3 bg-quantum-card border border-quantum-border rounded-xl">
              <div className="flex items-center gap-2 mb-1 text-gold-amber text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Módulo 3: Conexão e Expansão</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Instalação da Persona B e alinhamento coerente Pensamento + Sentimento + Sabedoria.
              </p>
            </div>

            <div className="p-3 bg-quantum-card border border-quantum-border rounded-xl">
              <div className="flex items-center gap-2 mb-1 text-emerald-400 text-xs font-bold">
                <Headphones className="w-3.5 h-3.5" />
                <span>Módulo 4: Meditações Quânticas</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Áudios frequenciais imersivos com player de coerência diária.
              </p>
            </div>

            <div className="p-3 bg-quantum-bg/70 border border-gold-amber/30 rounded-xl hover:border-gold-amber/50 transition-all">
              <div className="flex items-center gap-2 mb-1 text-gold-amber text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Oráculo Quântico</span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Acesse a qualquer momento no menu lateral para diagnósticos profundos e reprogramação de padrões limitantes.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'video2',
      title: 'O Diagnóstico Inicial & Metodologia',
      subtitle: 'Mapeando seu ponto de partida para o Salto Quântico',
      content: (
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden border border-quantum-border shadow-2xl">
            <QuantumVideoPlayer 
              key="diagnostico-video"
              videoUrl="https://www.youtube.com/embed/vQto6iumNgQ"
              title="Diagnóstico da Egrégora"
            />
          </div>

          <div className="bg-quantum-bg border border-quantum-border rounded-xl p-3.5 text-xs text-text-muted leading-relaxed space-y-2">
            <p className="font-semibold text-white">
              Para transmutar, precisamos reconhecer com honestidade a nossa frequência atual.
            </p>
            <p>
              Nos próximos dois passos, você realizará o preenchimento da <strong>Roda da Vida</strong> (para localizar sua Área Pivô) e a seleção do <strong>Filtro Emocional</strong> (para parametrizar sua Identidade Atual - Persona A).
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'roda-vida',
      title: 'Passo 1: Roda da Vida',
      subtitle: 'Avalie as 8 áreas para encontrarmos sua Área Pivô de Expansão',
      content: (
        <div className="space-y-3">
          <p className="text-text-muted text-xs">
            Ajuste a pontuação de cada setor para que o campo quântico identifique onde sua energia está sendo drenada.
          </p>
          <div className="bg-quantum-bg rounded-2xl border border-quantum-border max-h-[320px] overflow-y-auto p-3">
             <LifeWheel />
          </div>
        </div>
      )
    },
    {
      id: 'filtro-emocional',
      title: 'Passo 2: Filtro Emocional',
      subtitle: 'Identificação dos vícios da Persona A',
      content: (
        <div className="space-y-3">
          <p className="text-text-muted text-xs">
            Escolha de <strong>1 a 3 vícios emocionais</strong> que mais desafiam seu cotidiano. Isso definirá o ponto de partida do seu gráfico de Transição de Persona.
          </p>
          <div className="grid grid-cols-1 gap-2 max-h-[280px] overflow-y-auto pr-1">
            {vicesList.map((vice) => (
              <button
                key={vice}
                type="button"
                onClick={() => handleViceToggle(vice)}
                className={`text-left text-xs p-3 border rounded-xl transition-all cursor-pointer ${
                  selectedVices.includes(vice)
                    ? 'border-rose-500/40 bg-rose-500/10 text-rose-500 font-bold shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                    : 'border-quantum-border bg-quantum-bg text-text-muted hover:border-quantum-border hover:text-text-main'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span>{vice}</span>
                  {selectedVices.includes(vice) && <CheckCircle2 className="w-4 h-4 text-neon-cyan shrink-0" />}
                </div>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-text-muted pt-1">
            <span>{selectedVices.length}/3 selecionados</span>
            {selectedVices.length === 0 && <span className="text-amber-400">Selecione ao menos 1 vício para prosseguir</span>}
          </div>
        </div>
      )
    }
  ];

  if (!isOpen) return null;

  const current = steps[currentStep];

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-8 max-w-2xl w-full space-y-5 relative shadow-[0_20px_60px_rgba(0,0,0,0.9)] my-auto h-auto max-h-[90vh] overflow-y-auto"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-quantum-bg/90 hover:bg-quantum-elevated border border-quantum-border text-text-main hover:text-gold-amber transition-all cursor-pointer shadow-md z-20"
            title="Fechar Guia"
            aria-label="Fechar Guia"
          >
            <X className="w-5 h-5" />
          </button>
          
          {/* Stepper Header */}
          <div className="pr-10">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-neon-cyan bg-neon-cyan/10 px-2.5 py-0.5 rounded-full border border-neon-cyan/30">
                Passo {currentStep + 1} de {steps.length}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-display font-bold text-white">{current.title}</h2>
            <p className="text-xs text-text-muted mt-0.5">{current.subtitle}</p>
          </div>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5 py-1">
            {steps.map((_, idx) => (
              <div 
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStep 
                    ? 'w-8 bg-neon-cyan' 
                    : idx < currentStep 
                    ? 'w-4 bg-white/40' 
                    : 'w-2 bg-white/10'
                }`}
              />
            ))}
          </div>

          {/* Dynamic Content Area */}
          <div className="min-h-[260px]">
            {current.content}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              className={`px-4 py-2 text-xs font-bold transition-all ${currentStep === 0 ? 'opacity-0 pointer-events-none' : 'text-text-muted hover:text-white'}`}
            >
              Voltar
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => Math.min(steps.length - 1, prev + 1))}
                className="px-6 py-2.5 bg-gradient-to-r from-violet-purple to-neon-cyan hover:opacity-95 text-white font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <span>Continuar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={selectedVices.length === 0}
                className={`px-6 py-2.5 font-bold rounded-xl text-xs flex items-center gap-2 transition-all shadow-lg ${
                  selectedVices.length > 0 
                    ? 'bg-gradient-to-r from-neon-cyan to-emerald-400 text-black hover:opacity-95 cursor-pointer' 
                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Concluir Diagnóstico e Entrar</span>
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
