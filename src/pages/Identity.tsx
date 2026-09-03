import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Target, Zap, Save, Share2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import BeliefMatrixGraph from '../components/BeliefMatrixGraph';
import DecreeCardModal from '../components/DecreeCardModal';

export default function Identity() {
  const { state, updatePersonaA, updatePersonaB } = useAppContext();
  const [activeTab, setActiveTab] = useState<'A' | 'B'>('A');

  const [formA, setFormA] = useState(state.personaA);
  const [formB, setFormB] = useState(state.personaB);
  const [saved, setSaved] = useState(false);
  const [isDecreeModalOpen, setIsDecreeModalOpen] = useState(false);

  const handleSave = () => {
    updatePersonaA(formA);
    updatePersonaB(formB);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2">Mapeador de Identidades</h1>
          <p className="text-text-muted">Descreva quem você tem sido, e desenhe quem você escolhe se tornar.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDecreeModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gold-amber/20 text-gold-amber border border-gold-amber/30 hover:bg-gold-amber/30 rounded-xl transition-all font-medium text-xs md:text-sm cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Gerar Card do Decreto</span>
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-3 bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/30 rounded-xl transition-all font-medium cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saved ? 'Salvo!' : 'Salvar Matriz'}
          </button>
        </div>
      </header>

      {/* Interactive Belief Matrix Graph */}
      <BeliefMatrixGraph />

      {/* Tabs */}
      <div className="flex p-1 bg-white/5 rounded-2xl border border-white/5 w-full md:w-max">
        <button
          onClick={() => setActiveTab('A')}
          className={cn(
            "flex-1 md:w-48 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-sm",
            activeTab === 'A' ? "bg-white/10 text-white shadow-sm" : "text-text-muted hover:text-white"
          )}
        >
          <Target className="w-4 h-4" /> Eu Antigo (Loop)
        </button>
        <button
          onClick={() => setActiveTab('B')}
          className={cn(
            "flex-1 md:w-56 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-sm",
            activeTab === 'B' ? "bg-gradient-to-r from-gold-amber/20 to-transparent text-gold-amber shadow-sm" : "text-text-muted hover:text-gold-amber/80"
          )}
        >
          <Zap className="w-4 h-4" /> Eu Quântico (Abundância)
        </button>
      </div>

      {/* Form Area */}
      <div className="relative">
        {activeTab === 'A' ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6"
          >
            <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8">
              <h2 className="text-xl font-display font-medium text-white mb-6">A Identidade que você está soltando</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Narrativa Central</label>
                  <textarea 
                    value={formA.narrative}
                    onChange={(e) => setFormA(prev => ({...prev, narrative: e.target.value}))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-neon-cyan/50 h-32 resize-none"
                    placeholder="Ex: Eu sou uma pessoa que sempre luta por dinheiro e não tem tempo..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Pensamentos Repetitivos (P)</label>
                  <input 
                    value={formA.thoughts}
                    onChange={(e) => setFormA(prev => ({...prev, thoughts: e.target.value}))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-neon-cyan/50"
                    placeholder="Ex: Vai dar errado, as pessoas vão me julgar..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Comportamentos Reativos (C)</label>
                  <input 
                    value={formA.behaviors}
                    onChange={(e) => setFormA(prev => ({...prev, behaviors: e.target.value}))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-neon-cyan/50"
                    placeholder="Ex: Procrastino quando sinto medo, evito conversas difíceis..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Sentimentos Densos (S)</label>
                  <input 
                    value={formA.feelings}
                    onChange={(e) => setFormA(prev => ({...prev, feelings: e.target.value}))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-neon-cyan/50"
                    placeholder="Ex: Ansiedade crônica, culpa, escassez..."
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6"
          >
            <div className="bg-gradient-to-br from-[#121520] to-[#1a1711] border border-gold-amber/20 rounded-3xl p-6 md:p-8">
              <h2 className="text-xl font-display font-medium text-gold-amber mb-6">A Identidade que você escolhe ancorar</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Narrativa de Poder</label>
                  <textarea 
                    value={formB.narrative}
                    onChange={(e) => setFormB(prev => ({...prev, narrative: e.target.value}))}
                    className="w-full bg-white/5 border border-gold-amber/20 rounded-xl p-4 text-white focus:outline-none focus:border-gold-amber/50 h-32 resize-none"
                    placeholder="Ex: Eu sou um criador abundante, atraio oportunidades com facilidade..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Novos Pensamentos (P)</label>
                  <input 
                    value={formB.thoughts}
                    onChange={(e) => setFormB(prev => ({...prev, thoughts: e.target.value}))}
                    className="w-full bg-white/5 border border-gold-amber/20 rounded-xl p-4 text-white focus:outline-none focus:border-gold-amber/50"
                    placeholder="Ex: Tudo está conspirando a meu favor. Eu confio no fluxo..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Ações Alinhadas (C)</label>
                  <input 
                    value={formB.behaviors}
                    onChange={(e) => setFormB(prev => ({...prev, behaviors: e.target.value}))}
                    className="w-full bg-white/5 border border-gold-amber/20 rounded-xl p-4 text-white focus:outline-none focus:border-gold-amber/50"
                    placeholder="Ex: Acordo cedo para meditar, encaro desafios com postura de aprendiz..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-muted mb-2">Sentimento Antecipado (S)</label>
                  <input 
                    value={formB.feelings}
                    onChange={(e) => setFormB(prev => ({...prev, feelings: e.target.value}))}
                    className="w-full bg-white/5 border border-gold-amber/20 rounded-xl p-4 text-white focus:outline-none focus:border-gold-amber/50"
                    placeholder="Ex: Paz profunda, gratidão, êxtase da abundância..."
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <DecreeCardModal
        isOpen={isDecreeModalOpen}
        onClose={() => setIsDecreeModalOpen(false)}
        decreeText={state.personaB?.thoughts[0] || state.personaB?.narrative}
      />
    </div>
  );
}
