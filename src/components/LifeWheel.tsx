import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { Target, Save, Sparkles, Zap, Brain, Heart, Briefcase, DollarSign, Users, Home, Smile, Activity } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';

const iconsMap: Record<string, React.ReactNode> = {
  'Saúde e Disposição': <Activity className="w-4 h-4 text-emerald-400" />,
  'Desenvolvimento Intelectual': <Brain className="w-4 h-4 text-blue-400" />,
  'Equilíbrio Emocional': <Heart className="w-4 h-4 text-rose-400" />,
  'Realização e Propósito': <Target className="w-4 h-4 text-amber-400" />,
  'Recursos Financeiros': <DollarSign className="w-4 h-4 text-yellow-400" />,
  'Contribuição Social': <Users className="w-4 h-4 text-indigo-400" />,
  'Família': <Home className="w-4 h-4 text-orange-400" />,
  'Relacionamento Amoroso': <Heart className="w-4 h-4 text-pink-400" />,
  'Vida Social': <Users className="w-4 h-4 text-teal-400" />,
  'Hobbies e Diversão': <Smile className="w-4 h-4 text-cyan-400" />,
  'Plenitude e Felicidade': <Sparkles className="w-4 h-4 text-violet-400" />,
  'Espiritualidade': <Zap className="w-4 h-4 text-purple-400" />
};

export default function LifeWheel() {
  const { state, updateLifeWheel } = useAppContext();
  
  const defaultScores = {
    'Saúde e Disposição': 5,
    'Desenvolvimento Intelectual': 5,
    'Equilíbrio Emocional': 5,
    'Realização e Propósito': 5,
    'Recursos Financeiros': 5,
    'Contribuição Social': 5,
    'Família': 5,
    'Relacionamento Amoroso': 5,
    'Vida Social': 5,
    'Hobbies e Diversão': 5,
    'Plenitude e Felicidade': 5,
    'Espiritualidade': 5
  };

  const [scores, setScores] = useState<Record<string, number>>(
    state.lifeWheel?.scores || defaultScores
  );
  
  const [pivotArea, setPivotArea] = useState<string>(state.lifeWheel?.pivotArea || '');
  const [microAction, setMicroAction] = useState<string>(state.lifeWheel?.microAction || '');
  const [isSaved, setIsSaved] = useState(false);

  const categories = Object.keys(defaultScores);

  const chartData = categories.map(category => ({
    subject: category,
    value: scores[category],
    fullMark: 10,
  }));

  const handleScoreChange = (category: string, value: number) => {
    setScores(prev => ({ ...prev, [category]: value }));
    setIsSaved(false);
  };

  const handleSave = () => {
    updateLifeWheel({
      scores,
      pivotArea,
      microAction,
      lastUpdated: new Date().toISOString()
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const CustomTick = (props: any) => {
    const { payload, x, y, textAnchor, stroke, radius } = props;
    const isPivot = payload.value === pivotArea;
    return (
      <g className={isPivot ? 'animate-pulse' : ''}>
        <text 
          radius={radius} 
          stroke={stroke} 
          x={x} 
          y={y} 
          className="text-[9px] md:text-[10px]" 
          textAnchor={textAnchor}
          fill={isPivot ? "var(--color-[var(--color-neon-cyan)])" : "rgba(255,255,255,0.6)"}
          fontWeight={isPivot ? "bold" : "normal"}
        >
          {payload.value}
        </text>
      </g>
    );
  };

  return (
    <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-neon-cyan)]/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-purple/5 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-center gap-2 mb-8 relative z-10">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-purple/20 to-[var(--color-neon-cyan)]/20 flex items-center justify-center border border-[var(--color-neon-cyan)]/30 text-[var(--color-neon-cyan)] shrink-0 shadow-[0_0_15px_rgba(0,242,254,0.2)]">
          <Target className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-white">Matriz da Vida Interativa</h2>
          <p className="text-sm text-text-muted">Autoavaliação frequencial e definição de pivô</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Radar Chart */}
        <div className="lg:col-span-5 h-[350px] md:h-[450px] w-full flex items-center justify-center relative bg-black/20 rounded-3xl border border-white/5 p-4 shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
              <defs>
                <linearGradient id="colorRadar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-[var(--color-neon-cyan)])" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#7928CA" stopOpacity={0.6}/>
                </linearGradient>
              </defs>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={<CustomTick />} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-quantum-card)', borderColor: 'var(--color-quantum-border)', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: 'var(--color-[var(--color-neon-cyan)])' }}
              />
              <Radar
                name="Sintonia"
                dataKey="value"
                stroke="var(--color-[var(--color-neon-cyan)])"
                strokeWidth={2}
                fill="url(#colorRadar)"
                fillOpacity={1}
                isAnimationActive={true}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Sliders and Form */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {categories.map(cat => {
              const isPivot = cat === pivotArea;
              return (
                <div key={cat} className={`flex flex-col gap-2 p-3 rounded-xl border transition-all ${isPivot ? 'bg-[var(--color-neon-cyan)]/10 border-[var(--color-neon-cyan)]/50 shadow-[0_0_10px_rgba(0,242,254,0.1)]' : 'bg-white/5 border-white/5'}`}>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {iconsMap[cat]}
                      <label className={`text-[10px] md:text-[11px] font-semibold truncate ${isPivot ? 'text-[var(--color-neon-cyan)]' : 'text-white/80'}`}>{cat}</label>
                    </div>
                    <span className={`text-xs font-bold shrink-0 ${isPivot ? 'text-[var(--color-neon-cyan)]' : 'text-white/60'}`}>{scores[cat]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={scores[cat]}
                    onChange={(e) => handleScoreChange(cat, parseInt(e.target.value))}
                    className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${isPivot ? 'bg-[var(--color-neon-cyan)]/30' : 'bg-white/10'}`}
                    style={{
                      background: `linear-gradient(to right, ${isPivot ? 'var(--color-[var(--color-neon-cyan)])' : '#8B5CF6'} 0%, ${isPivot ? 'var(--color-[var(--color-neon-cyan)])' : '#8B5CF6'} ${scores[cat] * 10}%, rgba(255,255,255,0.1) ${scores[cat] * 10}%, rgba(255,255,255,0.1) 100%)`
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-gold-amber/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <label className="block text-xs font-bold text-gold-amber uppercase tracking-wider mb-2 relative z-10">
                  Definir Área Pivô
                </label>
                <select
                  value={pivotArea}
                  onChange={(e) => { setPivotArea(e.target.value); setIsSaved(false); }}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-amber/50 relative z-10 appearance-none"
                >
                  <option value="">Selecione a área prioritária...</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-white/5 rounded-2xl border border-white/10 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-purple/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <label className="block text-xs font-bold text-violet-400 uppercase tracking-wider mb-2 relative z-10">
                  Microação Semanal (ID Nova)
                </label>
                <input
                  type="text"
                  value={microAction}
                  onChange={(e) => { setMicroAction(e.target.value); setIsSaved(false); }}
                  placeholder="Ex: Meditar 10 min..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500/50 relative z-10"
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm shadow-lg ${
                isSaved 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-gradient-to-r from-violet-purple to-[var(--color-neon-cyan)] text-white border border-transparent'
              }`}
            >
              <Save className="w-5 h-5" />
              {isSaved ? 'Matriz Frequencial Atualizada!' : 'Ancorar Avaliação Quântica'}
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
}
