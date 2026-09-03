import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import LotusLogo from '../components/LotusLogo';
import { InstallPWA } from '../components/InstallPWA';
import { PortalLoader } from '../components/PortalLoader';
import { 
  Zap, 
  Dna, 
  BarChart3, 
  MessageSquare, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  ShieldCheck, 
  Users, 
  Sparkles,
  PhoneCall,
  Lock,
  ChevronRight,
  Download
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, loading } = useAppContext();
  const [forcePWAInstall, setForcePWAInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const EDUZZ_CHECKOUT_URL = (import.meta as any).env.VITE_EDUZZ_CHECKOUT_URL || "https://checkout.eduzz.com/SEU_CODIGO_AQUI";

  useEffect(() => {
    // Check if running in standalone mode
    const checkStandalone = 
      window.matchMedia('(display-mode: standalone)').matches || 
      (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);
  }, []);

  const handlePortalAccess = () => {
    setShowLoader(true);
  };

  const finalizeAccess = () => {
    if (user) {
      navigate('/app');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-quantum-bg text-text-main selection:bg-neon-cyan/30 selection:text-white font-sans relative overflow-x-hidden">
      <AnimatePresence>
        {showLoader && <PortalLoader onComplete={finalizeAccess} />}
      </AnimatePresence>

      {/* Background Ambient Quantum Glow Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[50vw] h-[50vw] max-w-[600px] rounded-full bg-violet-purple/15 blur-[160px]" />
        <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] max-w-[500px] rounded-full bg-neon-cyan/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-indigo-900/20 blur-[180px]" />
      </div>

      <InstallPWA forceShow={forcePWAInstall} onCloseForce={() => setForcePWAInstall(false)} />

      {/* Top Navigation */}
      <header className="relative z-20 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <LotusLogo size="md" showText={true} />
          </div>
          
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-white/70">
            <a href="#tecnologia" className="hover:text-neon-cyan transition-colors">Metodologia</a>
            <a href="#recursos" className="hover:text-neon-cyan transition-colors">Recursos</a>
            <a href="#depoimentos" className="hover:text-neon-cyan transition-colors">Depoimentos</a>
            <a href="#planos" className="hover:text-neon-cyan transition-colors">Plano Matriz</a>
          </nav>
          <div className="flex items-center gap-4">
            {!isStandalone && (
              <button 
                onClick={() => setForcePWAInstall(true)}
                className="hidden md:flex text-xs font-semibold bg-white/5 hover:bg-white/10 text-neon-cyan px-3 py-1.5 rounded-lg border border-white/10 transition-colors items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Instalar App
              </button>
            )}
            <button 
              onClick={handlePortalAccess}
              className="text-xs font-semibold text-white/80 hover:text-white transition-colors cursor-pointer hidden md:block"
            >
              Entrar na Plataforma
            </button>
            <button
              onClick={handlePortalAccess}
              className="px-4 py-2 bg-gradient-to-r from-violet-purple to-neon-cyan text-white hover:opacity-90 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-[0_0_20px_rgba(0,242,254,0.3)] flex items-center gap-1.5"
            >
              Acessar Portal <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main>
      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-24 px-6 text-center max-w-5xl mx-auto flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-neon-cyan mb-8"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Novo: Ecossistema Quântico Integrado</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl md:text-6xl font-display font-bold leading-[1.1] mb-6 tracking-tight"
        >
          Ecossistema de reprogramação neuro-vibracional e expansão de consciência
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-base md:text-lg text-white/70 max-w-2xl leading-relaxed mb-10"
        >
          Mapeamento frequencial, alinhamento de matrizes de identidade e gestão de acompanhamentos quânticos em uma única plataforma intuitiva e de alta precisão.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center"
        >
          <a
            href={EDUZZ_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-violet-purple to-neon-cyan rounded-xl text-white font-bold text-sm shadow-[0_0_30px_rgba(0,242,254,0.3)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Garantir Acesso ao Plano Matriz
          </a>
        </motion.div>
      </section>

      {/* Feature / Technology Section */}
      <section id="tecnologia" className="relative z-10 py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-mono uppercase text-violet-400 tracking-widest font-bold mb-3">Tecnologia Vibracional Projetada</h2>
          <h3 className="text-3xl font-display font-bold text-white mb-4">
            Tecnologia Vibracional Projetada para a sua expansão mental, emocional, espiritual e material
          </h3>
          <p className="text-white/60 text-sm">
            Combine física quântica aplicada, neurociência e organização clínica avançada em uma única solução.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-violet-500/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 text-violet-400 group-hover:scale-110 transition-transform">
              <Dna className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-3">Mapeamento Frequencial</h4>
            <p className="text-sm text-white/60 leading-relaxed">
              Avalie e ajuste suas frequências P+C+S (Pensamento, Sentimento e Sabedoria) criando gráficos precisos do seu estado de coerência diário.
            </p>
          </div>
          
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-neon-cyan/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-neon-cyan/10 flex items-center justify-center mb-6 text-neon-cyan group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-3">Ancoragem de Matriz</h4>
            <p className="text-sm text-white/60 leading-relaxed">
              Traduza visualmente o abandono da Persona A e consolidação da Persona B. O sistema reage e cobra sua consistência baseada nos dados.
            </p>
          </div>

          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-gold-amber/50 transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-gold-amber/10 flex items-center justify-center mb-6 text-gold-amber group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-3">Conexão com o todo</h4>
            <p className="text-sm text-white/60 leading-relaxed">
              Tenha suporte humanizado e inteligência oracular integrada para momentos onde o eco da limitação tenta sabotar o seu Salto Quântico.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing / Oferta Única */}
      <section id="planos" className="relative z-10 py-24 px-6 max-w-xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Investimento</h2>
          <h3 className="text-3xl font-display font-bold text-white">Plano Matriz</h3>
          <p className="text-sm text-white/60 mt-2">Sua jornada de expansão em uma única assinatura.</p>
        </div>

        <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl relative overflow-hidden shadow-[0_0_40px_rgba(0,242,254,0.1)] border-neon-cyan/50">
          <div className="absolute top-0 right-0 bg-neon-cyan text-[#070510] text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            Recomendado
          </div>
          
          <div className="mb-8 text-center">
            <span className="text-sm text-white/60 font-medium">R$</span>
            <span className="text-5xl font-display font-extrabold text-white">
              997,00
            </span>
            <p className="text-xs text-text-muted mt-2">em até 12x no cartão ou Pix</p>
          </div>
          
          <ul className="space-y-4 text-sm text-white/80 mb-8">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
              <span>Modelo de auto acompanhamento (12 meses de acesso à plataforma interativa da égrégora).</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
              <span>Encontro em 12 aulas ao vivo com a Natalia (uma por mês sobre travamentos da consciência e materialização abundante).</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
              <span>Sequência de aulas curtas e objetivas (5 a 7 min) com algoritmos práticos para ressignificação de medo, culpa, raiva e escassez + regulação do sistema nervoso.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
              <span>Acesso a meditações guiadas, cards de sabedoria diária e interpretação gráfica do estado vibracional.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" />
              <span>Suporte no WhatsApp pela comunidade da Égrégora.</span>
            </li>
            <li className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-gold-amber font-medium">Bônus Exclusivo: Roda da Vida Interativa para autoavaliação segmentada da realidade.</span>
            </li>
          </ul>
          
          <a
            href={EDUZZ_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-violet-purple to-neon-cyan text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all cursor-pointer flex items-center justify-center"
          >
            Garantir Acesso ao Plano Matriz
          </a>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="relative z-10 py-24 px-6 max-w-7xl mx-auto border-t border-white/5 bg-white/[0.02]">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Provas de Transformação</h2>
          <h3 className="text-3xl font-display font-bold text-white">O que Dizem Nossos Alunos</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "Achei que os processos seriam mais rápidos e fáceis. Fui me sentindo perdida, duvidando de mim e da minha capacidade, cheguei a esquecer minhas habilidades e competências, desacreditando de mim mesma. Percebi que precisava resgatar minha espiritualidade e autoconhecimento — e o curso veio ao encontro desse movimento. Hoje tenho fé e certeza que tudo dará certo. Estou no caminho!"
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "Eu tinha dificuldade de me relacionar... muitas vezes me sentia invisível e atraía pessoas indisponíveis. Ontem eu mudei essa crença parcialmente, algo já foi integrado. Saí com amigas e percebi que os olhares foram visíveis, a abordagem também. Como se o caminho estivesse livre! Nada bloqueado."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "Meditar, algo que eu nunca tinha feito com tanta constância, tem sido um mergulho no autoconhecimento. Menos ansiedade, menos tentativa de controle, mais presença e apreço ao que já sou, tenho e onde estou. Percebo cada vez mais que tudo está bem."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "Tenho conseguido sair dos ciclos de dor mais rápido. Não permaneço mais no papel de vítima e sofredora."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "De sábado pra hoje tô outra pessoa! Fiz a técnica que me ensinaram, identifiquei os padrões e as crenças. Meu nível de motivação hoje para fazer as coisas com mais leveza tá absurdo!"
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative">
            <div className="flex items-center gap-1 text-amber-400 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}
            </div>
            <p className="text-sm text-white/80 leading-relaxed italic">
              "Fui chamada para fazer um conteúdo digital na empresa onde trabalho. O primeiro sentimento foi medo de falar errado, vergonha. Cancelei esse pensamento, fechei os olhos e comecei a sentir eu falando bem, animada. No dia da gravação estava zero ansiosa, super tranquila. Se fosse a eu do passado, estaria de cabelo em pé."
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="relative z-10 py-24 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono uppercase text-violet-purple tracking-widest font-bold mb-3">Tire suas Dúvidas</h2>
          <h3 className="text-3xl font-display font-bold text-white">Perguntas Frequentes</h3>
        </div>

        <div className="space-y-4">
          {[
            { q: "O que é a Égrégora Lotus?", a: "É um ecossistema completo de reprogramação neuro-vibracional. Diferente de cursos comuns, aqui você rastreia a sua mudança de consciência na prática por meio de ferramentas, gráficos e inteligência." },
            { q: "Como funciona o Botão Ponto Zero?", a: "O Ponto Zero é uma ferramenta de emergência (S.O.S) projetada para regular seu sistema nervoso autônomo. Em momentos de crise, a respiração guiada desativa o pânico em poucos minutos." },
            { q: "Quais são as 4 Fases Arquetípicas?", a: "A jornada se divide em 4 fases: Identificação da Persona A (crenças limitantes), Limpeza Vibracional (ressignificação), Instalação da Persona B (nova identidade) e Cocriação de Realidade (materialização)." },
            { q: "O que é o Teste do Eco?", a: "É uma metodologia clínica para identificar como padrões antigos ainda 'ecoam' nas suas decisões diárias, permitindo que você contra-ataque pensamentos autossabotadores no ato." },
            { q: "Posso acessar pelo celular?", a: "Sim! A plataforma funciona perfeitamente em dispositivos móveis e você pode instalá-la como um Web App (PWA) no seu celular para ter acesso rápido como um aplicativo nativo." },
            { q: "O que acontece se eu não fizer meus check-ins?", a: "A plataforma acompanha seu 'Salto Quântico'. Ficar mais de 2 dias sem registrar suas intenções faz com que a sua coerência frequencial no sistema caia, sinalizando que você pode estar voltando aos padrões antigos." },
            { q: "O acompanhamento é vitalício?", a: "O Plano Matriz garante acesso anual, com renovação opcional. Durante os 12 meses você tem acesso completo ao portal e aos conteúdos." },
            { q: "Vou ter acesso à Natalia?", a: "Sim! Teremos 12 encontros ao vivo (um por mês) com a Natalia para discutir materialização, destravar consciências e aprofundar na sua jornada." },
            { q: "Como registro sincronidades na Timeline?", a: "A Timeline tem uma seção específica para anotar sinais e coincidências significativas, ajudando você a mapear o alinhamento das suas frequências com a realidade desejada." },
            { q: "Meus dados e diários são seguros?", a: "Totalmente. Utilizamos tecnologia em nuvem com criptografia de ponta e autenticação segura para garantir que seus relatos sejam 100% privados e confidenciais." }
          ].map((faq, i) => (
            <details key={i} className="bg-quantum-card border border-quantum-border rounded-2xl group overflow-hidden cursor-pointer hover:border-violet-purple/30 transition-colors">
              <summary className="p-6 font-bold text-white flex justify-between items-center outline-none">
                {faq.q}
                <ChevronRight className="w-5 h-5 text-neon-cyan group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-6 pb-6 text-sm text-text-muted leading-relaxed border-t border-white/5 pt-4">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Floating WhatsApp Button & Footer */}
      </main>

      <footer className="relative z-10 border-t border-white/10 py-12 px-6 text-center text-xs text-text-muted">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-3">
            <LotusLogo size="sm" />
            <span className="font-display font-bold text-base text-white">Égrégora Lotus</span>
          </div>
          <p className="max-w-md text-white/50">
            Plataforma de reprogramação neuro-vibracional e gestão de terapias quânticas.
          </p>
          <a
            href="https://wa.me/5512988287707?text=Ol%C3%A1%2C%20estou%20na%20landing%20page%20do%20portal%20Egr%C3%A9gora%20L%C3%B3tus.%20Estou%20com%20d%C3%BAvidas."
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-4 py-2 rounded-xl transition-all cursor-pointer font-bold"
          >
            <PhoneCall className="w-4 h-4" />
            Suporte Comunidade WhatsApp
          </a>
        </div>
        <p className="text-[11px] text-white/30">
          © {new Date().getFullYear()} Égrégora Lotus. Todos os direitos reservados.
        </p>
      </footer>

      {/* Floating WhatsApp Button Bottom-Right */}
      <a
        href="https://wa.me/5512988287707?text=Ol%C3%A1%2C%20estou%20na%20landing%20page%20do%20portal%20Egr%C3%A9gora%20L%C3%B3tus.%20Estou%20com%20d%C3%BAvidas."
        target="_blank"
        rel="noopener noreferrer"
        title="Falar no WhatsApp"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all hover:scale-110 cursor-pointer"
      >
        <PhoneCall className="w-6 h-6 animate-pulse" />
      </a>
    </div>
  );
}
