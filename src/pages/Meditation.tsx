import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { Play, Pause, FastForward, Rewind, Headphones, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import QuantumFrequencyPlayer from '../components/QuantumFrequencyPlayer';

const MEDITATIONS = [
  {
    id: 'parte1',
    title: 'Parte 1: Organização dos Chakras',
    durationMinutes: 15,
    impact: 5,
    inspiration: "Sustentação do campo vibracional e pontos de energia.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 'parte2',
    title: 'Parte 2: Manifestação da Realidade Ideal',
    durationMinutes: 20,
    impact: 8,
    inspiration: "Alinhamento quântico para atração de objetivos.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 'parte3',
    title: 'Parte 3: Colapso do Tempo (Criança Interior)',
    durationMinutes: 12,
    impact: 7,
    inspiration: "Cuidado e resgate das versões anteriores.",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

class QuantumSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(err => console.warn("Failed to resume AudioContext:", err));
      }
    } catch (e) {
      console.error("Failed to initialize AudioContext:", e);
    }
  }

  play(id: string) {
    try {
      this.init();
      if (!this.ctx) return;
      this.stop();

      const now = this.ctx.currentTime;

      // Master Gain for smooth fades (increased volume for mobile)
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, now);
      this.masterGain.gain.linearRampToValueAtTime(0.45, now + 1.2);
      this.masterGain.connect(this.ctx.destination);

      // Warm Low-pass Filter (increased cutoff to 1000Hz so higher Solfeggio tones pass clearly)
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(1000, now);
      this.filter.connect(this.masterGain);

      // Dynamic wave synthesis based on meditation profile
      if (id === 'abundancia') {
        // 528 Hz Solfeggio
        this.addOsc(528, 'sine', 0.5, this.filter);
        this.addOsc(264, 'triangle', 0.25, this.filter);
        this.addOsc(132, 'sine', 0.4, this.filter);
      } else if (id === 'matriz') {
        // 396 Hz Solfeggio
        this.addOsc(396, 'sine', 0.5, this.filter);
        this.addOsc(198, 'triangle', 0.25, this.filter);
        this.addOsc(99, 'sine', 0.45, this.filter);
      } else if (id === 'passado') {
        // 417 Hz Solfeggio
        this.addOsc(417, 'sine', 0.5, this.filter);
        this.addOsc(208.5, 'triangle', 0.25, this.filter);
        this.addOsc(104.25, 'sine', 0.45, this.filter);
      } else if (id === 'alfa') {
        // Alfa (10 Hz binaural beat)
        this.addBinaural(200, 210, this.filter);
        this.addOsc(100, 'sine', 0.4, this.filter);
      } else if (id === 'teta') {
        // Teta (6 Hz binaural beat)
        this.addBinaural(150, 156, this.filter);
        this.addOsc(75, 'sine', 0.45, this.filter);
      } else if (id === 'gama') {
        // Gama (40 Hz binaural beat)
        this.addBinaural(220, 260, this.filter);
        this.addOsc(110, 'sine', 0.35, this.filter);
      } else if (id === 'delta') {
        // Delta (2.5 Hz binaural beat)
        this.addBinaural(120, 122.5, this.filter);
        this.addOsc(60, 'sine', 0.5, this.filter);
      } else if (id === 'beta') {
        // Beta (15 Hz binaural beat)
        this.addBinaural(200, 215, this.filter);
        this.addOsc(100, 'sine', 0.35, this.filter);
      }

      // Slow atmospheric sweep for cosmic breathing
      this.lfo = this.ctx.createOscillator();
      this.lfo.type = 'sine';
      this.lfo.frequency.setValueAtTime(0.12, now);
      
      this.lfoGain = this.ctx.createGain();
      this.lfoGain.gain.setValueAtTime(100, now);

      this.lfo.connect(this.lfoGain);
      this.lfoGain.connect(this.filter.frequency);
      this.lfo.start(now);
    } catch (err) {
      console.error("Failed to play synthesizer audio:", err);
    }
  }

  private addOsc(freq: number, type: 'sine' | 'triangle' | 'sawtooth' | 'square', volume: number, target: AudioNode) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);

      osc.connect(gain);
      gain.connect(target);
      osc.start();
      this.oscs.push(osc);
    } catch (e) {
      console.warn("Failed to add oscillator:", e);
    }
  }

  private addBinaural(freqL: number, freqR: number, target: AudioNode) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    try {
      // Use standard ChannelMergerNode to pan left/right without createStereoPanner bugs
      const merger = this.ctx.createChannelMerger(2);
      merger.connect(target);

      // Left Channel
      const oscL = this.ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(freqL, now);

      const gainL = this.ctx.createGain();
      gainL.gain.setValueAtTime(0.35, now);
      oscL.connect(gainL);
      gainL.connect(merger, 0, 0); // connect to channel 0 (Left)
      oscL.start(now);
      this.oscs.push(oscL);

      // Right Channel
      const oscR = this.ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(freqR, now);

      const gainR = this.ctx.createGain();
      gainR.gain.setValueAtTime(0.35, now);
      oscR.connect(gainR);
      gainR.connect(merger, 0, 1); // connect to channel 1 (Right)
      oscR.start(now);
      this.oscs.push(oscR);
    } catch (e) {
      console.warn("Binaural merger failed, falling back to mixed oscillators", e);
      // Fallback: simple oscillators mixed to the main target
      this.addOsc(freqL, 'sine', 0.35, target);
      this.addOsc(freqR, 'sine', 0.35, target);
    }
  }

  playCompletionChime() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const chimeGain = this.ctx.createGain();
      chimeGain.gain.setValueAtTime(0, now);
      chimeGain.gain.linearRampToValueAtTime(0.25, now + 0.1);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 3.0);
      chimeGain.connect(this.ctx.destination);

      const notes = [528, 660, 792, 1056];
      notes.forEach(note => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(note, now);
        osc.connect(chimeGain);
        osc.start(now);
        osc.stop(now + 3.1);
      });
    } catch (e) {
      console.warn("Failed to play completion chime:", e);
    }
  }

  stop() {
    try {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        const currentGain = this.masterGain.gain.value;
        this.masterGain.gain.setValueAtTime(currentGain, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 0.3);
      }
    } catch (e) {
      console.warn("Volume fade error:", e);
    }

    setTimeout(() => {
      this.oscs.forEach(osc => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {}
      });
      this.oscs = [];

      if (this.lfo) {
        try { this.lfo.stop(); this.lfo.disconnect(); } catch (e) {}
        this.lfo = null;
      }
      if (this.lfoGain) {
        try { this.lfoGain.disconnect(); } catch (e) {}
        this.lfoGain = null;
      }
      if (this.filter) {
        try { this.filter.disconnect(); } catch (e) {}
        this.filter = null;
      }
      if (this.masterGain) {
        try { this.masterGain.disconnect(); } catch (e) {}
        this.masterGain = null;
      }
    }, 320);
  }
}

export default function Meditation() {
  const { addCheckIn } = useAppContext();
  const [selectedSession, setSelectedSession] = useState<typeof MEDITATIONS[0] | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);

  const synthRef = useRef<QuantumSynth | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    synthRef.current = new QuantumSynth();
    
    // Create native HTML5 Audio player for robust streaming on iOS/4G
    audioRef.current = new Audio();
    audioRef.current.loop = false; // We want the audio to end and trigger completion

    const handleTimeUpdate = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
    };

    const handleCanPlay = () => {
      setAudioLoading(false);
    };

    const handleWaiting = () => {
      setAudioLoading(true);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setIsCompleted(true);
      if (synthRef.current) {
        synthRef.current.stop();
        synthRef.current.playCompletionChime();
      }
    };

    audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
    audioRef.current.addEventListener('canplay', handleCanPlay);
    audioRef.current.addEventListener('waiting', handleWaiting);
    audioRef.current.addEventListener('ended', handleEnded);

    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('canplay', handleCanPlay);
        audioRef.current.removeEventListener('waiting', handleWaiting);
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current.src = "";
      }
    };
  }, []);

  useEffect(() => {
    if (selectedSession) {
      setCurrentTime(0);
      setIsCompleted(false);
      setIsPlaying(false);
      setAudioLoading(true);
      
      if (audioRef.current) {
        audioRef.current.src = selectedSession.audioUrl;
        audioRef.current.load();
      }
    } else {
      if (synthRef.current) {
        synthRef.current.stop();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      setIsPlaying(false);
      setAudioLoading(false);
    }
  }, [selectedSession]);

  const togglePlay = () => {
    if (selectedSession) {
      if (!synthRef.current) {
        synthRef.current = new QuantumSynth();
      }
      
      const audio = audioRef.current;
      
      if (isPlaying) {
        if (synthRef.current) {
          synthRef.current.stop();
        }
        if (audio) {
          audio.pause();
        }
        setIsPlaying(false);
      } else {
        // Try starting the ambient Solfeggio frequency synthesizer
        try {
          synthRef.current.play(selectedSession.id);
        } catch (e) {
          console.warn("Synthesizer error:", e);
        }
        
        // Start streaming the high-quality meditation audio
        if (audio) {
          setAudioLoading(true);
          audio.play()
            .then(() => {
              setIsPlaying(true);
              setAudioLoading(false);
            })
            .catch(err => {
              console.error("Audio play failed:", err);
              // Fallback: continue timer visually even if blocked by mobile browser
              setIsPlaying(true);
              setAudioLoading(false);
            });
        } else {
          setIsPlaying(true);
        }
      }
    }
  };

  const skip = (seconds: number) => {
    if (selectedSession && audioRef.current) {
      const audio = audioRef.current;
      const duration = audio.duration || selectedSession.durationMinutes * 60;
      const nextTime = Math.max(0, Math.min(duration - 0.5, audio.currentTime + seconds));
      
      audio.currentTime = nextTime;
      setCurrentTime(nextTime);
      
      if (nextTime >= duration - 1) {
        setIsPlaying(false);
        setIsCompleted(true);
        if (synthRef.current) {
          synthRef.current.stop();
          synthRef.current.playCompletionChime();
        }
      }
    }
  };

  const completeMeditation = () => {
    if (selectedSession) {
      addCheckIn({
        date: new Date().toISOString(),
        scoreP: 10,
        scoreC: 10,
        scoreS: 10,
        decision: `Completei a meditação: ${selectedSession.title}`,
        gratitude: 'Sou grato por este momento de expansão.',
        intentions: 'Integrar a alta frequência no meu dia.',
      });
      setSelectedSession(null);
      setIsCompleted(false);
      setCurrentTime(0);
      setIsPlaying(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const durationSeconds = selectedSession ? selectedSession.durationMinutes * 60 : 0;
  const progress = durationSeconds > 0 ? (currentTime / durationSeconds) * 100 : 0;

  if (selectedSession) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[75vh] px-4">
        <button 
          onClick={() => {
            setSelectedSession(null);
            setIsPlaying(false);
            if (synthRef.current) synthRef.current.stop();
          }}
          className="text-white/50 hover:text-white self-start text-sm font-medium mb-2 flex items-center gap-1 active:scale-95 transition-transform"
        >
          ← Voltar para lista
        </button>
        
        <div className="w-full bg-quantum-card border border-quantum-border rounded-[32px] p-6 md:p-10 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-[var(--color-neon-cyan)]/5 blur-[120px] pointer-events-none" />
          
          <div className="relative z-10 w-full flex flex-col items-center">
            {/* Visualizer and Pulsing Waves */}
            <motion.div 
              className="w-24 h-24 md:w-28 md:h-28 rounded-full flex flex-col items-center justify-center mb-6 border border-white/10 relative"
              style={{ background: 'radial-gradient(circle at center, rgba(0, 242, 255, 0.2) 0%, transparent 70%)' }}
              animate={isPlaying ? { 
                scale: [1, 1.05, 1], 
                boxShadow: ["0 0 15px rgba(0,242,255,0.3)", "0 0 35px rgba(0,242,255,0.5)", "0 0 15px rgba(0,242,255,0.3)"] 
              } : {}}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <Headphones className="w-10 h-10 text-white opacity-80" />
            </motion.div>

            {/* Soundwave animation */}
            {isPlaying && (
              <div className="flex items-center gap-1 h-6 mb-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((bar) => (
                  <motion.div
                    key={bar}
                    className="w-1 bg-[var(--color-neon-cyan)] rounded-full"
                    animate={{
                      height: [6, Math.random() * 18 + 8, 6],
                    }}
                    transition={{
                      duration: 0.5 + bar * 0.08,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </div>
            )}

            <h2 className="text-xl md:text-2xl font-display font-bold mb-3 px-2 leading-tight">{selectedSession.title}</h2>
            <p className="text-[var(--color-neon-cyan)] italic mb-8 text-xs md:text-sm px-4 max-w-md">{selectedSession.inspiration}</p>

            {/* Timer Display */}
            <div className="text-2xl md:text-3xl font-mono font-bold text-white/90 mb-4 tracking-wider">
              {formatTime(currentTime)} <span className="text-white/30 text-lg">/ {formatTime(durationSeconds)}</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-white/10 h-1.5 rounded-full mb-8 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[var(--color-neon-cyan)] to-[var(--color-violet-purple)] h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Controls optimized for phone tap targets */}
            <div className="flex items-center gap-8 mb-8">
              <button 
                onClick={() => skip(-15)} 
                className="text-white/60 hover:text-white transition-colors p-3 active:scale-90"
                title="Voltar 15s"
              >
                <Rewind className="w-7 h-7" />
              </button>
              
              <button 
                onClick={togglePlay}
                className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                {audioLoading ? (
                  <div className="w-6 h-6 border-[3px] border-black border-t-transparent rounded-full animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-6 h-6 fill-black" />
                ) : (
                  <Play className="w-6 h-6 fill-black ml-1" />
                )}
              </button>

              <button 
                onClick={() => skip(15)} 
                className="text-white/60 hover:text-white transition-colors p-3 active:scale-90"
                title="Avançar 15s"
              >
                <FastForward className="w-7 h-7" />
              </button>
            </div>

            {/* Tips for mobile users */}
            <p className="text-[11px] text-white/40 max-w-xs text-center mb-6 leading-relaxed">
              💡 <strong>Dica de Áudio:</strong> Use fones de ouvido para as ondas binaurais. Se não ouvir o som, certifique-se de desativar o modo silencioso/vibrar físico do seu celular.
            </p>

            {isCompleted && (
              <motion.button 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={completeMeditation}
                className="w-full sm:w-auto px-8 py-4 bg-[var(--color-neon-cyan)]/20 hover:bg-[var(--color-neon-cyan)]/30 text-[var(--color-neon-cyan)] border border-[var(--color-neon-cyan)]/30 rounded-full font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <CheckCircle2 className="w-5 h-5" />
                Concluir & Elevar
              </motion.button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto px-4">
      <header className="mb-6">
        <h1 className="text-2xl md:text-4xl font-display font-bold tracking-tight mb-2">Meditações de Frequência</h1>
        <p className="text-text-muted text-sm md:text-base">Ajuste seu Estado de Ser e eleve sua frequência através de harmônicos Solfeggio e ondas Binaurais.</p>
      </header>

      {/* Sintonizador de Frequências Quânticas em Tempo Real */}
      <QuantumFrequencyPlayer embedded={true} />

      <div className="pt-4">
        <h2 className="text-xl font-bold text-white mb-4">Trilhas de Meditação Guiada</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {MEDITATIONS.map(meditation => (
          <div 
            key={meditation.id}
            onClick={() => setSelectedSession(meditation)}
            className="bg-quantum-card border border-quantum-border hover:border-white/20 rounded-[24px] p-5 cursor-pointer transition-all hover:bg-white/5 flex flex-col group active:scale-98"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 group-hover:bg-[var(--color-violet-purple)]/20 group-hover:text-[var(--color-violet-purple)] transition-colors">
              <Headphones className="w-5 h-5" />
            </div>
            <h3 className="text-base md:text-lg font-display font-medium text-white mb-2">{meditation.title}</h3>
            <p className="text-xs md:text-sm text-white/50 mb-4 flex-1 line-clamp-3">{meditation.inspiration}</p>
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/10">
              <span className="text-xs font-medium text-white/40 uppercase tracking-widest">{meditation.durationMinutes} min</span>
              <span className="text-xs font-bold text-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/10 px-2.5 py-0.5 rounded-full">+{meditation.impact} Freq</span>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
}
