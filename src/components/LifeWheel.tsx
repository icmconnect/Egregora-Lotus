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
      lastUpdated: new Date().toISOString()
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const CustomTick = (props: any) => {
    const { payload, x, y, textAnchor, stroke, radius } = props;
    return (
      <g>
        <text 
          radius={radius} 
          stroke={stroke} 
          x={x} 
          y={y} 
          className="text-[9px] md:text-[10px]" 
          textAnchor={textAnchor}
          fill="var(--color-text-muted)"
          fontWeight="normal"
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
          <p className="text-sm text-text-muted">Autoavaliação frequencial das 12 áreas fundamentais</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Radar Chart */}
        <div className="lg:col-span-5 h-[350px] md:h-[450px] w-full flex items-center justify-center relative bg-quantum-card rounded-3xl border border-quantum-border p-4 shadow-inner">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="65%" data={chartData}>
              <PolarGrid stroke="var(--color-quantum-border)" />
              <PolarAngleAxis dataKey="subject" tick={<CustomTick />} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-quantum-card)', borderColor: 'var(--color-quantum-border)', borderRadius: '12px', fontSize: '12px' }}
                itemStyle={{ color: 'var(--color-neon-cyan)' }}
              />
              <Radar
                name="Sintonia"
                dataKey="value"
                stroke="var(--color-neon-cyan)"
                strokeWidth={2}
                fill="var(--color-neon-cyan)"
                fillOpacity={0.15}
                isAnimationActive={true}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Sliders and Form */}
        <div className="lg:col-span-7 space-y-6 flex flex-col justify-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 max-h-[360px] overflow-y-auto pr-2 custom-scrollbar">
            {categories.map(cat => {
              return (
                <div key={cat} className="flex flex-col gap-2 p-3 rounded-xl border transition-all bg-quantum-card border-quantum-border">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {iconsMap[cat]}
                      <label className="text-[10px] md:text-[11px] font-semibold truncate text-text-main">{cat}</label>
                    </div>
                    <span className="text-xs font-bold shrink-0 text-text-muted">{scores[cat]}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={scores[cat]}
                    onChange={(e) => handleScoreChange(cat, parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer bg-overlay-medium"
                    style={{
                      background: `linear-gradient(to right, var(--color-neon-cyan) 0%, var(--color-neon-cyan) ${scores[cat] * 10}%, var(--color-overlay-medium) ${scores[cat] * 10}%, var(--color-overlay-medium) 100%)`
                    }}
                  />
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleSave}
              className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm shadow-lg cursor-pointer ${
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
