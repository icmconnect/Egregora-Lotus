import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CheckCircle, SlidersHorizontal, Sparkles, HeartPulse, ShieldCheck, Share2 } from 'lucide-react';
import { format } from 'date-fns';
import { generateQuantumInsight } from '../lib/gemini';
import DecreeCardModal from '../components/DecreeCardModal';
import BackButton from '../components/BackButton';

export default function CheckIn() {
  const { addCheckIn, userLevel } = useAppContext();
  const navigate = useNavigate();

  const [scoreP, setScoreP] = useState(5);
  const [scoreC, setScoreC] = useState(5);
  const [scoreS, setScoreS] = useState(5);
  const [decision, setDecision] = useState('');
  const [gratitude, setGratitude] = useState('');
  const [intentions, setIntentions] = useState('');
  const [quantumGratitude1, setQuantumGratitude1] = useState('');
  const [quantumGratitude2, setQuantumGratitude2] = useState('');
  const [quantumGratitude3, setQuantumGratitude3] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [isDecreeModalOpen, setIsDecreeModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Generate AI Insight
    const aiInsight = await generateQuantumInsight(scoreP, scoreC, scoreS, intentions, decision);
    
    addCheckIn({
      date: new Date().toISOString(),
      scoreP,
      scoreC,
      scoreS,
      decision,
      gratitude,
      intentions,
      quantumGratitudes: [quantumGratitude1, quantumGratitude2, quantumGratitude3].filter(Boolean),
      insight: aiInsight,
    });
    
    setInsight(aiInsight);
    setIsSubmitting(false);
  };

  const finish = () => navigate('/app');

  const today = format(new Date(), 'dd/MM/yyyy');

  // Progressive Language Definitions per Level
  const levelInfo = {
    0: {
      badge: 'Nível 0: Ancoragem Biológica',
      title: 'Check-in de Regulação Corporal & Estresse',
      pLabel: 'Clareza Mental / Foco Biológico',
      pDesc: 'Como esteve seu nível de clareza mental e regulação de estresse hoje? (1 = Exausto/Sobrevivência, 10 = Calmo/Focado)',
      cLabel: 'Ações de Desaceleração & Cuidado',
      cDesc: 'Suas ações de hoje ajudaram a diminuir o cortisol e manter seu corpo seguro e em paz?',
      sLabel: 'Sensação Fisiológica Dominante',
      sDesc: 'Como o seu corpo se sentiu hoje fisicamente? (1 = Tensão/Ansiedade, 10 = Leveza/Segurança)',
      actionPlaceholder: 'Ex: Fiz 3 respirações profundas em vez de reagir com ansiedade ao imprevisto...',
    },
    1: {
      badge: 'Nível 1: Metacognição & Neuroplasticidade',
      title: 'Check-in de Quebra de Padrões Preditivos',
      pLabel: 'Pensamento Metacognitivo (Interrupção)',
      pDesc: 'O quão consciente você esteve dos seus pensamentos automáticos e scripts antigos?',
      cLabel: 'Comportamento de Micro-Contradição',
      cDesc: 'Você aplicou alguma interrupção de padrão ou escolheu um novo caminho neural hoje?',
      sLabel: 'Sentimento de Desconexão do Passado',
      sDesc: 'Sua resposta emocional foi reativa (repetindo o passado) ou consciente (presente)?',
      actionPlaceholder: 'Ex: Percebi o gatilho automático de preocupação e interrompi o padrão imediatamente...',
    },
    2: {
      badge: 'Nível 2: Salto Quântico',
      title: 'Check-in de Frequência & Matriz',
      pLabel: 'Pensamento - Eletricidade (Vetor P)',
      pDesc: 'O quão focado na Nova Identidade você conseguiu manter seus pensamentos durante o dia?',
      cLabel: 'Comportamento - Ações de Colapso (Vetor C)',
      cDesc: 'As suas ações de hoje pontuaram na frequência da Matriz de Abundância?',
      sLabel: 'Sentimento - Magnetismo (Vetor S)',
      sDesc: 'O quão elevado(a) e alinhado(a) você se sentiu na emoção antecipada do futuro?',
      actionPlaceholder: 'Ex: Agi a partir do meu Eu do Futuro e tomei a decisão com total certeza...',
    },
    3: {
      badge: 'Nível 3: Mestre do Campo',
      title: 'Check-in de Sustentação do Campo Unificado',
      pLabel: 'Visão de Mestre & Sintonia Fina',
      pDesc: 'Sua mente permaneceu no estado de observador do campo unificado?',
      cLabel: 'Ações de Colapso de Onda Habitual',
      cDesc: 'Suas micro-ações se tornaram votos automáticos na nova realidade?',
      sLabel: 'Assinatura Eletromagnética Elevada',
      sDesc: 'Sua assinatura eletromagnética permaneceu em paz, amor e gratidão contínua?',
      actionPlaceholder: 'Ex: Mantive o estado de fluxo absoluto e observei as sincronicidades acontecerem...',
    },
  }[userLevel];

  if (insight) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-full bg-quantum-card border border-quantum-border rounded-3xl p-8 text-center relative overflow-hidden">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(ellipse_at_center,rgba(0,242,255,0.1)_0%,transparent_50%)] pointer-events-none" />
          <Sparkles className="w-12 h-12 text-gold-amber mx-auto mb-6" />
          <h2 className="text-2xl font-display font-bold mb-4 text-text-main">Mentor Quântico</h2>
          <div className="text-text-main whitespace-pre-wrap text-left bg-overlay-soft p-6 rounded-xl text-sm italic border border-quantum-border mb-8">
            {insight}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={() => setIsDecreeModalOpen(true)}
              className="flex-1 py-4 bg-gold-amber/20 hover:bg-gold-amber/30 text-gold-amber border border-gold-amber/40 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
              Gerar Card do Decreto
            </button>
            <button 
              onClick={finish}
              className="flex-1 py-4 bg-gold-amber text-quantum-bg hover:bg-gold-amber rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-5 h-5" />
              Integrar e Concluir
            </button>
          </div>
        </div>

        <DecreeCardModal
          isOpen={isDecreeModalOpen}
          onClose={() => setIsDecreeModalOpen(false)}
          decreeText={intentions || decision || gratitude}
          coherenceScore={Math.round(((scoreP + scoreC + scoreS) / 30) * 100)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto">
      <BackButton />
      <header className="mb-6 text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-amber/10 border border-gold-amber/30 text-gold-amber text-xs font-mono font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{levelInfo.badge}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-text-main">{levelInfo.title}</h1>
        <p className="text-text-muted">Ajuste Frequencial • {today}</p>
      </header>

      {userLevel === 0 && (
        <div className="bg-gold-amber/10 border border-gold-amber/30 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <HeartPulse className="w-6 h-6 text-gold-amber shrink-0" />
            <p className="text-xs md:text-sm text-text-main">
              Sentindo estresse ou agitação no corpo? Faça 1 minuto de Respiração SOS antes de preencher.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app/meditacao')}
            className="shrink-0 px-3 py-1.5 bg-gold-amber hover:opacity-90 text-quantum-bg font-semibold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Acessar SOS
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 space-y-8 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-terracotta/5 blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 space-y-10">
          
          {/* P - Pensamento */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-lg font-medium text-text-main flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-gold-amber/20 text-gold-amber flex items-center justify-center font-display font-bold text-sm">P</span>
                {levelInfo.pLabel}
              </label>
              <span className="text-gold-amber font-display font-bold">{scoreP}/10</span>
            </div>
            <p className="text-sm text-text-muted mb-4">{levelInfo.pDesc}</p>
            <input 
              type="range" min="1" max="10" 
              value={scoreP} onChange={(e) => setScoreP(Number(e.target.value))}
              className="w-full accent-gold-amber"
            />
          </div>

          {/* C - Comportamento */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-lg font-medium text-text-main flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-gold-amber/20 text-gold-amber flex items-center justify-center font-display font-bold text-sm">C</span>
                {levelInfo.cLabel}
              </label>
              <span className="text-gold-amber font-display font-bold">{scoreC}/10</span>
            </div>
            <p className="text-sm text-text-muted mb-4">{levelInfo.cDesc}</p>
            <input 
              type="range" min="1" max="10" 
              value={scoreC} onChange={(e) => setScoreC(Number(e.target.value))}
              className="w-full accent-gold-amber"
            />
          </div>

          {/* S - Sentimento */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-lg font-medium text-text-main flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-terracotta/20 text-terracotta flex items-center justify-center font-display font-bold text-sm">S</span>
                {levelInfo.sLabel}
              </label>
              <span className="text-terracotta font-display font-bold">{scoreS}/10</span>
            </div>
            <p className="text-sm text-text-muted mb-4">{levelInfo.sDesc}</p>
            <input 
              type="range" min="1" max="10" 
              value={scoreS} onChange={(e) => setScoreS(Number(e.target.value))}
              className="w-full accent-terracotta"
            />
          </div>

          <div className="pt-6 border-t border-quantum-border space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-4">
                Qual ação consciente/alinhada você tomou hoje?
              </label>
              <textarea 
                required
                value={decision}
                onChange={(e) => setDecision(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber h-24 resize-none"
                placeholder={levelInfo.actionPlaceholder}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text-muted mb-4">
                Gratidão do Dia (O que já é real?)
              </label>
              <textarea 
                required
                value={gratitude}
                onChange={(e) => setGratitude(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber h-24 resize-none"
                placeholder="Ex: Sou grato por ter saúde, paz interior e novas oportunidades de crescimento..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-4">
                Intenções para o Alinhamento Frequencial
              </label>
              <textarea 
                required
                value={intentions}
                onChange={(e) => setIntentions(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber h-24 resize-none"
                placeholder="Ex: Minha intenção hoje é ser a calma que preserva o equilíbrio em qualquer situação..."
              />
            </div>
          </div>

          <div className="pt-6 border-t border-quantum-border space-y-6">
            <h3 className="text-xl font-display font-bold text-gold-amber flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Diário de Gratidão Quântica
            </h3>
            <p className="text-sm text-text-muted">Registre 3 intenções diárias ou motivos de gratidão para ancorar sua frequência.</p>
            
            <div className="space-y-4">
              <input 
                type="text"
                required
                value={quantumGratitude1}
                onChange={(e) => setQuantumGratitude1(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber"
                placeholder="1. Minha primeira intenção/gratidão..."
              />
              <input 
                type="text"
                required
                value={quantumGratitude2}
                onChange={(e) => setQuantumGratitude2(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber"
                placeholder="2. Minha segunda intenção/gratidão..."
              />
              <input 
                type="text"
                required
                value={quantumGratitude3}
                onChange={(e) => setQuantumGratitude3(e.target.value)}
                className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-4 text-text-main focus:outline-none focus:border-gold-amber"
                placeholder="3. Minha terceira intenção/gratidão..."
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gold-amber text-quantum-bg hover:bg-gold-amber rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="animate-pulse">Sincronizando com o Campo...</span>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Salvar Frequência Diária
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
