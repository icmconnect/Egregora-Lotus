import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Target, Zap, Save, Share2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';
import BeliefMatrixGraph from '../../components/BeliefMatrixGraph';
import DecreeCardModal from '../../components/DecreeCardModal';

export default function IdentityLegacy() {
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
            className="flex items-center gap-2 px-6 py-3 bg-gold-amber/20 text-gold-amber border border-gold-amber/30 hover:bg-gold-amber/30 rounded-xl transition-all font-medium cursor-pointer"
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
            className="space-y-6 bg-quantum-card border border-quantum-border p-6 rounded-2xl"
          >
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Narrativa da Persona A</label>
              <textarea
                value={formA.narrative || ''}
                onChange={(e) => setFormA({ ...formA, narrative: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={3}
                placeholder="Como é a história que o Velho Eu conta sobre si mesmo?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Pensamentos Repetitivos (Sinal Elétrico)</label>
              <textarea
                value={formA.thoughts || ''}
                onChange={(e) => setFormA({ ...formA, thoughts: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: É difícil demais, não vai dar certo..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Emoções Viciadas (Sinal Magnético)</label>
              <textarea
                value={formA.feelings || ''}
                onChange={(e) => setFormA({ ...formA, feelings: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: Ansiedade, escassez, frustração..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Comportamentos no Piloto Automático</label>
              <textarea
                value={formA.behaviors || ''}
                onChange={(e) => setFormA({ ...formA, behaviors: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: Procrastinar, evitar conversas difíceis..."
              />
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-6 bg-quantum-card border border-quantum-border p-6 rounded-2xl"
          >
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Narrativa da Persona B (Eu Realizado)</label>
              <textarea
                value={formB.narrative || ''}
                onChange={(e) => setFormB({ ...formB, narrative: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={3}
                placeholder="Como é a história do seu Eu Quântico de Abundância?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Novos Pensamentos Alinhados</label>
              <textarea
                value={formB.thoughts || ''}
                onChange={(e) => setFormB({ ...formB, thoughts: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: Eu crio a minha realidade com clareza..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Emoções Elevadas Sustentadas</label>
              <textarea
                value={formB.feelings || ''}
                onChange={(e) => setFormB({ ...formB, feelings: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: Gratidão profunda, certeza, liberdade, paz..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Novas Ações e Decisões Conscientes</label>
              <textarea
                value={formB.behaviors || ''}
                onChange={(e) => setFormB({ ...formB, behaviors: e.target.value })}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3 text-white focus:outline-none focus:border-gold-amber"
                rows={2}
                placeholder="Ex: Focar no essencial, honrar acordos diários..."
              />
            </div>
          </motion.div>
        )}
      </div>

      <DecreeCardModal 
        isOpen={isDecreeModalOpen}
        onClose={() => setIsDecreeModalOpen(false)}
        personaB={state.personaB}
      />
    </div>
  );
}
