import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import LotusLogo from '../components/LotusLogo';
import { InstallPWA } from '../components/InstallPWA';
import { 
  Zap, 
  Dna, 
  MessageSquare, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  Sparkles,
  PhoneCall,
  ChevronRight,
  Download,
  X,
  Brain,
  Heart,
  Compass,
  Tag, // 🖤 Ícone para o banner
  ShoppingBag // 🖤 Ícone para o botão flutuante
} from 'lucide-react';

// (Mantenha as constantes TEXT_TESTIMONIALS, PRINT_TESTIMONIALS, MODULES, COURSE_MODULES exatamente como estão no seu arquivo original)

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAppContext();
  const [forcePWAInstall, setForcePWAInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPrintsModal, setShowPrintsModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  
  // 🖤 Estado para controlar o aparecimento do botão flutuante
  const [showStickyCTA, setShowStickyCTA] = useState(false);

  const EDUZZ_CHECKOUT_URL = 'https://sun.eduzz.com/39ZRQKKOWE';

  useEffect(() => {
    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);
  }, []);

  // 🖤 Efeito para mostrar o botão flutuante ao rolar a página
  useEffect(() => {
    const handleScroll = () => {
      // Mostra o botão após o usuário rolar 600px (passando da primeira dobra)
      if (window.scrollY > 600) {
        setShowStickyCTA(true);
      } else {
        setShowStickyCTA(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handlePortalAccess = () => {
    if (user) {
      navigate('/app');
    } else {
      navigate('/login');
    }
  };

  const handleBuyClick = () => {
    window.open(EDUZZ_CHECKOUT_URL, '_blank', 'noopener,noreferrer');
  };

  const scrollToTestimonials = () => {
    const el = document.getElementById('depoimentos');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  // (Mantenha o array FAQ_ITEMS exatamente como está no seu arquivo original)

  return (
    <div className="min-h-screen bg-[#070510] text-white selection:bg-neon-cyan/30 selection:text-white font-sans relative overflow-x-hidden">
      
      {/* 🖤 BANNER DE BLACK NOVEMBER NO TOPO */}
      <div className="bg-gradient-to-r from-violet-purple via-neon-cyan to-violet-purple text-[#070510] py-2 px-4 text-center font-bold text-xs md:text-sm tracking-wide relative z-30 shadow-[0_0_20px_rgba(0,242,254,0.4)] flex items-center justify-center gap-2">
        <Tag className="w-4 h-4 animate-bounce" />
        <span>BLACK NOVEMBER EGREGORA LOTUS — Condição Especial por Tempo Limitado!</span>
      </div>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[50vw] h-[50vw] max-w-[600px] rounded-full bg-violet-purple/15 blur-[160px]" />
        <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] max-w-[500px] rounded-full bg-neon-cyan/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-indigo-900/20 blur-[180px]" />
      </div>

      <InstallPWA forceShow={forcePWAInstall} onCloseForce={() => setForcePWAInstall(false)} />

      <header className="relative z-20 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <LotusLogo size="md" showText={true} />
          </div>
          
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-white/70">
            <a href="#metodologia" className="hover:text-neon-cyan transition-colors">Metodologia</a>
            <a href="#aulas" className="hover:text-neon-cyan transition-colors">Aulas</a>
            <a href="#depoimentos" className="hover:text-neon-cyan transition-colors">Depoimentos</a>
            <a href="#planos" className="hover:text-neon-cyan transition-colors">Plano Matriz</a>
          </nav>
          <div className="flex items-center gap-4">
            {!isStandalone && (
              <button onClick={() => setForcePWAInstall(true)} className="hidden md:flex text-xs font-semibold bg-white/5 hover:bg-white/10 text-neon-cyan px-3 py-1.5 rounded-lg border border-white/10 transition-colors items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />
                Instalar App
              </button>
            )}
            <button onClick={handlePortalAccess} className="text-xs font-semibold text-white/80 hover:text-white transition-colors cursor-pointer hidden md:block">
              Entrar na Plataforma
            </button>
            <button onClick={handlePortalAccess} className="px-4 py-2 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-90 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-[0_0_20px_rgba(0,242,254,0.3)] flex items-center gap-1.5">
              Acessar Portal <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <section className="relative z-10 pt-20 pb-20 px-6 text-center max-w-5xl mx-auto flex flex-col items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-[11px] font-medium text-violet-300 mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Oferta Especial de Black November — O Maior Salto do Ano</span>
        </motion.div>
        
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="text-4xl md:text-6xl font-display font-bold leading-[1.1] mb-6 tracking-tight">
          Você já tentou de tudo e nada mudou.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-purple via-neon-cyan to-gold-amber">Não é falta de esforço.</span>
          <br />
          É falta de reprogramação na raiz.
        </motion.h1>
        
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="text-base md:text-lg text-white/70 max-w-2xl leading-relaxed mb-10">
          O <strong className="text-white">Egrégora Lotus</strong> é um ecossistema de reprogramação neuro-vibracional com <strong className="text-white">aulas gravadas</strong>, meditações guiadas e ferramentas de diagnóstico — para você acessar quando quiser, pelos próximos <strong className="text-white">12 meses</strong>.
        </motion.p>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
          <button onClick={handleBuyClick} className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-purple to-neon-cyan rounded-xl text-white font-bold text-sm shadow-[0_0_30px_rgba(0,242,254,0.3)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2">
            <Zap className="w-4 h-4" />
            Garantir Oferta de Black November
          </button>
          <button onClick={scrollToTestimonials} className="w-full sm:w-auto px-6 py-4 bg-white/5 hover:bg-white/10 text-white/80 rounded-xl font-semibold text-sm border border-white/10 transition-all cursor-pointer flex items-center justify-center gap-2">
            Ver depoimentos reais
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>
      </section>

      {/* (Mantenha as seções de Metodologia, Aulas e Depoimentos exatamente como estão) */}

      {/* 🖤 SEÇÃO DE PREÇO ATUALIZADA */}
      <section id="planos" className="relative z-10 py-20 px-6 max-w-xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Condição Exclusiva</h2>
          <h3 className="text-3xl font-display font-bold text-white">Plano Matriz — Black November</h3>
          <p className="text-sm text-white/60 mt-2">12 meses de acesso completo com condições inéditas nesta temporada.</p>
        </div>
        <div className="bg-white/5 border border-neon-cyan/40 p-8 rounded-3xl relative overflow-hidden shadow-[0_0_50px_rgba(0,242,254,0.15)]">
          <div className="absolute top-0 right-0 bg-gradient-to-r from-violet-purple to-neon-cyan text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider shadow-md">
            Super Black 🖤
          </div>
          <div className="mb-8 text-center">
            <p className="text-xs text-neon-cyan font-semibold mb-1 uppercase tracking-wider">Investimento com Desconto Especial</p>
            <div className="flex flex-col items-center justify-center gap-1">
              {/* Preço antigo riscado */}
              <span className="text-sm text-white/40 line-through">De R$ 1.197,00</span>
              {/* Preço novo */}
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-sm text-white/60 font-medium">12x</span>
                <span className="text-5xl font-display font-extrabold text-white">R$ 103,17</span>
              </div>
              <p className="text-xs text-white/60 mt-1">ou <strong className="text-neon-cyan">R$ 997,00 à vista</strong> no PIX</p>
              <p className="text-[10px] text-gold-amber mt-2 font-semibold bg-gold-amber/10 px-3 py-1 rounded-full">Use o cupom: SUPERBLACK</p>
            </div>
          </div>
          <ul className="space-y-4 text-sm text-white/80 mb-8">
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span><strong className="text-white">12 meses de acesso</strong> à plataforma completa.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span><strong className="text-white">4 módulos com aulas gravadas</strong> (assista quando quiser).</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Oráculo Quântico, Espaço da Metacognição e Mapeamento de Identidade.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Meditações guiadas de alta frequência com tecnologia de áudio integrada.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Suporte técnico dedicado no WhatsApp.</span></li>
            <li className="flex items-start gap-3"><Sparkles className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" /><span className="text-gold-amber font-medium">Bônus Exclusivo Black November: Roda da Vida e Botão Ponto Zero (SOS).</span></li>
          </ul>
          <button onClick={handleBuyClick} className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-violet-purple via-neon-cyan to-violet-purple text-white font-bold text-sm shadow-[0_0_25px_rgba(0,242,254,0.4)] hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2">
            Garantir Oferta de Black November
            <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-center text-[11px] text-white/50 mt-4 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-neon-cyan" />
            Garantia de 7 dias após a compra
          </p>
        </div>
      </section>

      {/* (Mantenha a seção "Mais Provas", FAQ e rodapé exatamente como estão) */}

      {/* 🖤 BOTÃO FLUTUANTE FIXO (STICKY CTA) */}
      <AnimatePresence>
        {showStickyCTA && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="fixed bottom-0 left-0 right-0 z-50 p-3 md:p-4"
          >
            <div className="max-w-lg mx-auto bg-[#0f0a1a]/95 backdrop-blur-xl border border-neon-cyan/40 rounded-2xl shadow-[0_-5px_30px_rgba(0,242,254,0.25)] p-3 flex items-center justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] text-white/60 font-medium uppercase tracking-wider">Black November</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xs text-white/40 line-through">R$ 1.197</span>
                  <span className="text-lg font-bold text-white">R$ 997</span>
                  <span className="text-[10px] text-neon-cyan font-semibold">à vista</span>
                </div>
              </div>
              <button
                onClick={handleBuyClick}
                className="px-5 py-2.5 bg-gradient-to-r from-violet-purple to-neon-cyan text-white rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(0,242,254,0.4)] hover:scale-105 transition-transform flex items-center gap-2 whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                Garantir Vaga
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* (Mantenha o botão do WhatsApp, Modal de Prints, Lightbox e Footer exatamente como estão) */}
    </div>
  );
}
