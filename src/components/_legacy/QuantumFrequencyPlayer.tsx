// ARQUIVO PRESERVADO PARA USO FUTURO — Não importar em nenhuma rota.
import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Clock, 
  Sparkles, 
  Zap, 
  Radio, 
  ChevronDown, 
  Sliders, 
  Maximize2, 
  X,
  Headphones
} from 'lucide-react';

export interface SolfeggioFrequency {
  hz: number;
  name: string;
  code: string;
  benefit: string;
  chakra: string;
  color: string;
}

export const SOLFEGGIO_FREQUENCIES: SolfeggioFrequency[] = [
  { hz: 174, name: "Alívio & Anestésico Natural", code: "174 Hz", benefit: "Redução do estresse e ancoragem do corpo biológico.", chakra: "Raiz", color: "#f87171" },
  { hz: 285, name: "Regeneração & Matriz Celular", code: "285 Hz", benefit: "Restauração de tecidos e reestruturação de energia.", chakra: "Sacral", color: "#fb923c" },
  { hz: 396, name: "Liberação de Medo & Culpa", code: "396 Hz", benefit: "Transmutação da culpa e desintegração de bloqueios da Persona A.", chakra: "Plexo Solar", color: "#facc15" },
  { hz: 432, name: "Harmonia Universal", code: "432 Hz", benefit: "Sintonia com a vibração natural da geometria quântica.", chakra: "Coração", color: "#4ade80" },
  { hz: 528, name: "Milagres & Reparo do DNA", code: "528 Hz", benefit: "A Frequência do Amor. Ativação de novos códigos biológicos.", chakra: "Coração Superior", color: "#22c55e" },
  { hz: 639, name: "Conexão & Relacionamentos", code: "639 Hz", benefit: "Harmonização de laços e sintonia com o campo unificado.", chakra: "Garganta", color: "#38bdf8" },
  { hz: 741, name: "Intuição & Limpeza Frequencial", code: "741 Hz", benefit: "Despertar da percepção e purificação de toxinas emocionais.", chakra: "Terceiro Olho", color: "#818cf8" },
  { hz: 852, name: "Ordem Espiritual & Visão Arquetípica", code: "852 Hz", benefit: "Reconexão com a Persona B e restauração da ordem interior.", chakra: "Coroa", color: "#c084fc" },
  { hz: 963, name: "Conexão Divina (Glândula Pineal)", code: "963 Hz", benefit: "Frequência Mestra. Iluminação e colapso consciente da realidade.", chakra: "Campo Unificado", color: "#e879f9" },
];

export interface BinauralBeat {
  id: string;
  name: string;
  diffHz: number;
  type: string;
  benefit: string;
}

export const BINAURAL_BEATS: BinauralBeat[] = [
  { id: 'off', name: 'Sem Binaural', diffHz: 0, type: 'Puro', benefit: 'Tom Solfeggio Isocrônico puro.' },
  { id: 'delta', name: 'Delta (2 Hz)', diffHz: 2, type: 'Sono / Regeneração', benefit: 'Acesso ao inconsciente profundo e restauração.' },
  { id: 'theta', name: 'Theta (6 Hz)', diffHz: 6, type: 'Meditação / Reprogramação', benefit: 'Estado de transe leve e dissolução de crenças limitantes.' },
  { id: 'alpha', name: 'Alpha (10 Hz)', diffHz: 10, type: 'Relaxamento / Foco', benefit: 'Sincronização dos hemisférios cerebrais em estado de fluxo.' },
  { id: 'beta', name: 'Beta (18 Hz)', diffHz: 18, type: 'Clareza / Presença', benefit: 'Alinhamento cognitivo e atenção focada.' },
  { id: 'gamma', name: 'Gamma (40 Hz)', diffHz: 40, type: 'Evolução / Insight', benefit: 'Picos de percepção quântica e hiper-conexão.' },
];

interface Props {
  embedded?: boolean;
  onCloseModal?: () => void;
}

export default function QuantumFrequencyPlayer({ embedded = false, onCloseModal }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedFreq, setSelectedFreq] = useState<SolfeggioFrequency>(SOLFEGGIO_FREQUENCIES[4]); // 528 Hz default
  const [selectedBinaural, setSelectedBinaural] = useState<BinauralBeat>(BINAURAL_BEATS[3]); // Alpha 10Hz default
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(15);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number | null>(15 * 60);
  const [waveShape, setWaveShape] = useState<OscillatorType>('sine');

  // Web Audio Context refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mainOscRef = useRef<OscillatorNode | null>(null);
  const binauralOscRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const mergerRef = useRef<ChannelMergerNode | null>(null);
  const timerIntervalRef = useRef<any>(null);

  // Initialize and update Audio Nodes
  const stopAudio = () => {
    try {
      if (mainOscRef.current) {
        mainOscRef.current.stop();
        mainOscRef.current.disconnect();
        mainOscRef.current = null;
      }
      if (binauralOscRef.current) {
        binauralOscRef.current.stop();
        binauralOscRef.current.disconnect();
        binauralOscRef.current = null;
      }
    } catch {
      // Ignore cleanup errors
    }
    setIsPlaying(false);
  };

  const startAudio = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }

      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;

      // Stop previous oscillators
      stopAudio();

      // Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : volume * 0.3, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      const baseFreq = selectedFreq.hz;
      const binauralDiff = selectedBinaural.diffHz;

      if (binauralDiff > 0) {
        // Stereo Binaural Beat setup (Left = baseFreq, Right = baseFreq + binauralDiff)
        const merger = ctx.createChannelMerger(2);

        // Left Channel Oscillator
        const oscL = ctx.createOscillator();
        oscL.type = waveShape;
        oscL.frequency.setValueAtTime(baseFreq, ctx.currentTime);

        // Right Channel Oscillator
        const oscR = ctx.createOscillator();
        oscR.type = waveShape;
        oscR.frequency.setValueAtTime(baseFreq + binauralDiff, ctx.currentTime);

        oscL.connect(merger, 0, 0); // Left channel
        oscR.connect(merger, 0, 1); // Right channel

        merger.connect(masterGain);

        oscL.start();
        oscR.start();

        mainOscRef.current = oscL;
        binauralOscRef.current = oscR;
        mergerRef.current = merger;
      } else {
        // Mono Solfeggio Tone
        const osc = ctx.createOscillator();
        osc.type = waveShape;
        osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
        osc.connect(masterGain);
        osc.start();
        mainOscRef.current = osc;
      }

      setIsPlaying(true);
    } catch (err) {
      console.warn("AudioContext error starting Quantum Synth:", err);
    }
  };

  // Toggle play/pause
  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  };

  // Handle live parameters change while playing
  useEffect(() => {
    if (isPlaying) {
      startAudio();
    }
  }, [selectedFreq, selectedBinaural, waveShape]);

  // Handle live volume change
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const targetGain = isMuted ? 0 : volume * 0.3;
      gainNodeRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume, isMuted]);

  // Timer Countdown Logic
  useEffect(() => {
    if (timerMinutes === null) {
      setTimeLeftSeconds(null);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    setTimeLeftSeconds(timerMinutes * 60);
  }, [timerMinutes]);

  useEffect(() => {
    if (!isPlaying || timeLeftSeconds === null) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimeLeftSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timerIntervalRef.current);
          stopAudio();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isPlaying, timeLeftSeconds]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const formatSeconds = (sec: number | null) => {
    if (sec === null) return '∞ Contínuo';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-6 space-y-6 relative overflow-hidden shadow-2xl ${
      embedded ? '' : 'max-w-2xl mx-auto'
    }`}>
      {/* Background Quantum Gradient Glow */}
      <div 
        className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
        style={{ backgroundColor: selectedFreq.color }}
      />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-2xl flex items-center justify-center border border-white/20 shadow-md transition-all duration-500"
            style={{ backgroundColor: `${selectedFreq.color}25` }}
          >
            <Radio className="w-5 h-5" style={{ color: selectedFreq.color }} />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
              Sintonizador de Frequências Quânticas
            </h3>
            <p className="text-xs text-text-muted">
              Solfeggio & Batimentos Binaurais (Sintetizados via Web Audio)
            </p>
          </div>
        </div>

        {onCloseModal && (
          <button 
            onClick={onCloseModal}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Active Frequency Display & Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center relative z-10">
        {/* Left Column: Visual Pulsing Orb & Play Button */}
        <div className="md:col-span-5 flex flex-col items-center justify-center bg-black/40 border border-white/5 rounded-2xl p-6 text-center space-y-4">
          <div className="relative flex items-center justify-center">
            {/* Pulsing rings when playing */}
            {isPlaying && (
              <>
                <div 
                  className="absolute w-28 h-28 rounded-full animate-ping opacity-30"
                  style={{ backgroundColor: selectedFreq.color }}
                />
                <div 
                  className="absolute w-36 h-36 rounded-full border border-dashed opacity-40 animate-spin"
                  style={{ borderColor: selectedFreq.color, animationDuration: '12s' }}
                />
              </>
            )}

            <button
              onClick={togglePlay}
              className="w-20 h-20 rounded-full flex items-center justify-center transition-all transform active:scale-95 shadow-2xl relative z-10 cursor-pointer"
              style={{ 
                backgroundColor: isPlaying ? '#ffffff' : selectedFreq.color,
                color: isPlaying ? '#000000' : '#ffffff',
                boxShadow: `0 0 30px ${selectedFreq.color}60`
              }}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 fill-black" />
              ) : (
                <Play className="w-8 h-8 fill-white translate-x-0.5" />
              )}
            </button>
          </div>

          <div>
            <span 
              className="inline-block text-2xl font-display font-bold"
              style={{ color: selectedFreq.color }}
            >
              {selectedFreq.code}
            </span>
            <div className="text-xs font-semibold text-white/90 mt-0.5">{selectedFreq.name}</div>
            <div className="text-[11px] text-text-muted mt-1 max-w-xs">{selectedFreq.benefit}</div>
          </div>

          {/* Equalizer Visualizer Bars */}
          <div className="flex items-center gap-1 h-6">
            {[0.4, 0.8, 0.5, 1, 0.6, 0.9, 0.4, 0.7, 0.5, 0.8, 0.3].map((h, i) => (
              <div 
                key={i}
                className={`w-1 rounded-full transition-all duration-300 ${isPlaying ? 'animate-pulse' : 'opacity-30'}`}
                style={{ 
                  height: isPlaying ? `${Math.max(20, h * 100)}%` : '20%',
                  backgroundColor: selectedFreq.color,
                  animationDelay: `${i * 100}ms`
                }}
              />
            ))}
          </div>
        </div>

        {/* Right Column: Solfeggio & Binaural Selectors */}
        <div className="md:col-span-7 space-y-4">
          {/* Solfeggio Picker */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-gold-amber" />
              <span>Frequência Solfeggio Matriz</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
              {SOLFEGGIO_FREQUENCIES.map((f) => {
                const isSelected = selectedFreq.hz === f.hz;
                return (
                  <button
                    key={f.hz}
                    onClick={() => setSelectedFreq(f)}
                    className={`p-2 rounded-xl text-left transition-all border text-xs cursor-pointer ${
                      isSelected 
                        ? 'bg-white/15 border-white/40 text-white shadow-md' 
                        : 'bg-white/5 border-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    <span className="block font-bold" style={{ color: f.color }}>{f.hz} Hz</span>
                    <span className="block text-[10px] truncate opacity-80">{f.chakra}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Binaural Beat Selector */}
          <div>
            <label className="block text-[11px] font-bold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-gold-amber" />
              <span>Batimento Binaural (Frequência Cerebral)</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {BINAURAL_BEATS.map((b) => {
                const isSelected = selectedBinaural.id === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBinaural(b)}
                    className={`p-2 rounded-xl text-left transition-all border text-xs cursor-pointer ${
                      isSelected 
                        ? 'bg-gold-amber/20 border-gold-amber/50 text-white shadow-md' 
                        : 'bg-white/5 border-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    <span className="block font-bold text-gold-amber text-[11px]">{b.name}</span>
                    <span className="block text-[9px] text-white/50 truncate">{b.type}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Volume & Timer Bar */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            {/* Volume */}
            <div className="flex items-center gap-2 bg-black/30 p-2 rounded-xl border border-white/5">
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className="text-white/60 hover:text-white cursor-pointer"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-gold-amber" />}
              </button>
              <input 
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-full accent-gold-amber cursor-pointer"
              />
            </div>

            {/* Timer */}
            <div className="flex items-center justify-between bg-black/30 px-3 py-2 rounded-xl border border-white/5 text-xs">
              <div className="flex items-center gap-1.5 text-white/70">
                <Clock className="w-3.5 h-3.5 text-gold-amber" />
                <span className="font-mono text-[11px]">{formatSeconds(timeLeftSeconds)}</span>
              </div>
              <div className="flex gap-1">
                {[5, 15, 30, null].map((m, idx) => (
                  <button
                    key={idx}
                    onClick={() => setTimerMinutes(m)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                      timerMinutes === m ? 'bg-amber-400 text-black' : 'text-white/40 hover:text-white'
                    }`}
                  >
                    {m === null ? '∞' : `${m}m`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
