import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { 
  Sparkles, 
  Zap, 
  ShieldAlert, 
  CheckCircle2, 
  RefreshCw, 
  ArrowRight, 
  Layers, 
  Eye, 
  HelpCircle,
  X,
  Compass
} from 'lucide-react';

export interface BeliefNode {
  id: string;
  type: 'personaA' | 'trigger' | 'personaB' | 'sync';
  title: string;
  description: string;
  status: 'active' | 'transmuting' | 'anchored';
  origin?: string;
  counterCommand?: string;
  impactCoherence: number; // e.g. +15%
}

export default function BeliefMatrixGraph() {
  const { state } = useAppContext();
  const [selectedNode, setSelectedNode] = useState<BeliefNode | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'transmuting' | 'anchored'>('all');

  // Build dynamic nodes from user's state (Persona A and Persona B)
  const personaANodes: BeliefNode[] = (Array.isArray(state.personaA?.thoughts) ? state.personaA.thoughts : [state.personaA?.thoughts || 'Sinto que não sou capaz de sustentar grandes resultados.']).map((thought, idx) => ({
    id: `pa-${idx}`,
    type: 'personaA' as const,
    title: `Sombra ${idx + 1}: ${thought.slice(0, 30)}...`,
    description: thought,
    status: (idx === 0 ? 'transmuting' : 'active') as BeliefNode['status'],
    origin: 'Padrão herdado e experiências do passado (Persona A)',
    counterCommand: (Array.isArray(state.personaB?.thoughts) ? state.personaB.thoughts[idx] : state.personaB?.thoughts) || 'Eu sou a presença firme e inabalável que atrai e sustenta a abundância.',
    impactCoherence: 15 + idx * 5
  }));

  const triggerNodes: BeliefNode[] = [
    {
      id: 'trg-1',
      type: 'trigger' as const,
      title: 'O Teste do Eco (Gatilho Biológico)',
      description: 'O cérebro preditivo tenta disparar cortisol ao surgir uma oportunidade nova.',
      status: 'transmuting' as const,
      origin: 'Mecanismo de proteção do ego',
      counterCommand: 'Ponto Zero ativado! Observo o eco sem me fundir a ele.',
      impactCoherence: 20
    }
  ];

  const personaBNodes: BeliefNode[] = (Array.isArray(state.personaB?.thoughts) ? state.personaB.thoughts : [state.personaB?.thoughts || 'Eu sou o criador consciente e seguro da minha realidade.']).map((thought, idx) => ({
    id: `pb-${idx}`,
    type: 'personaB' as const,
    title: `Luz ${idx + 1}: Recodificação`,
    description: thought,
    status: 'anchored' as const,
    origin: 'Matriz de Consciência Elevada (Persona B)',
    counterCommand: thought,
    impactCoherence: 25 + idx * 5
  }));

  const allNodes = [...personaANodes, ...triggerNodes, ...personaBNodes];

  const filteredNodes = allNodes.filter(n => {
    if (filterStatus === 'all') return true;
    return n.status === filterStatus;
  });

  return (
    <div className="bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-6 space-y-6 relative overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h3 className="text-lg md:text-xl font-display font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-gold-amber" />
            <span>Matriz Visual do Grafo de Crenças Quânticas</span>
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Mapeamento dos nós de transmutação entre a Persona A (Escassez/Sombra) e Persona B (Abundância/Luz).
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-black/30 p-1 rounded-xl border border-white/5 text-xs self-start md:self-auto">
          {(['all', 'active', 'transmuting', 'anchored'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-2.5 py-1 rounded-lg font-semibold uppercase tracking-wider text-[10px] transition-all cursor-pointer ${
                filterStatus === status
                  ? 'bg-gold-amber/20 text-gold-amber border border-gold-amber/40 shadow-sm'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              {status === 'all' ? 'Todos os Nós' : status === 'active' ? 'Ativas (Sombra)' : status === 'transmuting' ? 'Em Transmutação' : 'Ancoradas'}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Interactive Canvas Graph */}
      <div className="relative bg-black/40 border border-white/10 rounded-2xl p-6 min-h-[320px] flex items-center justify-center overflow-x-auto">
        {/* SVG Energy Connecting Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-current text-white/10">
          <line x1="20%" y1="50%" x2="50%" y2="50%" stroke="rgba(239, 68, 68, 0.4)" strokeWidth="2" strokeDasharray="4 4" className="animate-pulse" />
          <line x1="50%" y1="50%" x2="80%" y2="50%" stroke="rgba(0, 242, 255, 0.5)" strokeWidth="2" />
        </svg>

        {/* Nodes Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full relative z-10">
          {/* Column 1: Persona A (Sombra / Limitantes) */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5 px-2">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Crenças da Persona A (Sombra)</span>
            </div>
            {personaANodes.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer transform hover:-translate-y-0.5 ${
                  selectedNode?.id === node.id 
                    ? 'bg-red-500/20 border-red-400 text-white shadow-lg shadow-red-500/10' 
                    : 'bg-red-500/10 border-red-500/20 text-red-200 hover:bg-red-500/15'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="truncate">{node.title}</span>
                  <span className="text-[9px] bg-red-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider text-red-300">
                    {node.status}
                  </span>
                </div>
                <p className="text-[11px] text-white/70 line-clamp-2">{node.description}</p>
              </button>
            ))}
          </div>

          {/* Column 2: Trigger / O Eco (Transmutação) */}
          <div className="space-y-3 flex flex-col justify-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5 px-2 text-center md:text-left">
              <Zap className="w-3.5 h-3.5" />
              <span>Ponto de Alquimia (O Eco)</span>
            </div>
            {triggerNodes.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer transform hover:-translate-y-0.5 ${
                  selectedNode?.id === node.id 
                    ? 'bg-purple-500/30 border-purple-400 text-white shadow-lg shadow-purple-500/20' 
                    : 'bg-purple-500/10 border-purple-500/30 text-purple-200 hover:bg-purple-500/20'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span>{node.title}</span>
                  <span className="text-[9px] bg-purple-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider text-purple-300">
                    Ativo
                  </span>
                </div>
                <p className="text-[11px] text-white/80">{node.description}</p>
                <div className="mt-2 text-[10px] text-gold-amber font-semibold flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  <span>Transmutação de Frequência</span>
                </div>
              </button>
            ))}
          </div>

          {/* Column 3: Persona B (Luz / Ancoradas) */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-gold-amber flex items-center gap-1.5 px-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Comandos da Persona B (Luz)</span>
            </div>
            {personaBNodes.map((node) => (
              <button
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer transform hover:-translate-y-0.5 ${
                  selectedNode?.id === node.id 
                    ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/10' 
                    : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-200 hover:bg-cyan-500/15'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="truncate">{node.title}</span>
                  <span className="text-[9px] bg-cyan-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Ancorado
                  </span>
                </div>
                <p className="text-[11px] text-white/80 line-clamp-2">{node.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Selected Node Drawer / Detail Modal */}
      {selectedNode && (
        <div className="bg-black/80 border border-white/20 rounded-2xl p-5 space-y-3 animate-in fade-in duration-300 relative">
          <button 
            onClick={() => setSelectedNode(null)}
            className="absolute top-4 right-4 text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              selectedNode.type === 'personaA' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
              selectedNode.type === 'trigger' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
              'bg-gold-amber/20 text-gold-amber border border-gold-amber/30'
            }`}>
              {selectedNode.type === 'personaA' ? 'Sombra (Persona A)' : selectedNode.type === 'trigger' ? 'Ponto de Transmutação' : 'Matriz Elevada (Persona B)'}
            </span>
            <span className="text-xs text-gold-amber font-mono font-bold">
              +{selectedNode.impactCoherence}% Coerência
            </span>
          </div>

          <h4 className="text-base font-bold text-white">{selectedNode.title}</h4>
          <p className="text-xs text-white/80 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5">
            {selectedNode.description}
          </p>

          {selectedNode.counterCommand && (
            <div className="p-3 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30 rounded-xl space-y-1">
              <span className="text-[10px] font-bold text-gold-amber uppercase tracking-wider block">
                ⚡ Decreto de Contra-Ataque Quântico:
              </span>
              <p className="text-xs font-semibold text-white italic">
                "{selectedNode.counterCommand}"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
