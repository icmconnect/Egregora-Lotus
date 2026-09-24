import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import LotusLogo from '../components/LotusLogo';
import { InstallPWA } from '../components/InstallPWA';
import QuantumPortalLoader from '../components/QuantumPortalLoader';
import ThemeToggle from '../components/ThemeToggle';
import VideoModal from '../components/VideoModal';
import { 
  Zap, 
  Brain, 
  Compass, 
  Fingerprint, 
  Headphones, 
  CheckCircle2, 
  ArrowRight, 
  Star, 
  PhoneCall,
  ChevronRight,
  Download,
  Play,
  Eye,
  Aperture,
  Layers,
  Flower
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAppContext();
  const [forcePWAInstall, setForcePWAInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [activeVideo, setActiveVideo] = useState<{ url: string; title: string } | null>(null);
  const EDUZZ_CHECKOUT_URL = "https://sun.eduzz.com/39ZRQKKOWE?cupom=PREVENDA";

  useEffect(() => {
    // Check if running in standalone mode
    const checkStandalone = 
      window.matchMedia('(display-mode: standalone)').matches || 
      (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);
  }, []);

  // Redireciona se logado
  const finalizeAccess = () => {
    setShowLoader(false);
    navigate('/app');
  };

  const handlePortalAccess = () => {
    navigate(user ? '/app' : '/login');
  };

  useEffect(() => {
    if (user) {
      navigate('/app');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-quantum-bg text-text-main selection:bg-gold-amber/30 selection:text-text-main font-sans relative overflow-x-hidden">
      {/* JSON-LD Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {"@type": "Question", "name": "Como funciona o acesso?", "acceptedAnswer": {"@type": "Answer", "text": "Após a compra, você recebe um e-mail com link para criar sua senha."}},
          {"@type": "Question", "name": "Preciso instalar algum app?", "acceptedAnswer": {"@type": "Answer", "text": "Não é obrigatório. Funciona no navegador ou como PWA."}}
        ]
      })}} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "Egrégora Lotus",
        "url": "https://lotus.nataliahalabi.com.br",
        "logo": "https://lotus.nataliahalabi.com.br/logo.png",
        "contactPoint": {
          "@type": "ContactPoint",
          "email": "suporte@nataliahalabi.com.br",
          "contactType": "customer support"
        }
      })}} />

      <AnimatePresence>
        {showLoader && <QuantumPortalLoader onComplete={finalizeAccess} />}
      </AnimatePresence>

      {/* Background Ambient Quantum Glow Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-20%] left-[10%] w-[50vw] h-[50vw] max-w-[600px] rounded-full bg-terracotta/10 blur-[160px]" />
        <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] max-w-[500px] rounded-full bg-gold-amber/10 blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[20%] w-[60vw] h-[60vw] max-w-[700px] rounded-full bg-gold-amber/5 blur-[180px]" />
      </div>

      <InstallPWA forceShow={forcePWAInstall} onCloseForce={() => setForcePWAInstall(false)} />

      {/* Top Navigation */}
      <header className="relative z-20 border-b border-quantum-border bg-quantum-bg/85 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <LotusLogo size="md" showText={true} />
          </div>
          
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-text-muted">
            <a href="#tecnologia" className="hover:text-gold-amber transition-colors">Metodologia</a>
            <a href="#depoimentos" className="hover:text-gold-amber transition-colors">Depoimentos</a>
            <a href="#planos" className="hover:text-gold-amber transition-colors">Plano Matriz</a>
            <a href="#faq" className="hover:text-gold-amber transition-colors">Dúvidas</a>
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />
            {!isStandalone && (
              <button 
                onClick={() => setForcePWAInstall(true)}
                className="hidden md:flex text-xs font-semibold bg-overlay-soft hover:bg-overlay-medium text-gold-amber px-3 py-1.5 rounded-lg border border-quantum-border transition-colors items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Instalar App
              </button>
            )}
            <button
              onClick={handlePortalAccess}
              className="px-4 py-2 bg-gradient-to-r from-terracotta to-gold-amber text-white hover:opacity-95 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm flex items-center gap-1.5 active:scale-95"
            >
              Acessar Portal <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main>
      {/* Hero Section */}
      <section className="relative z-10 pt-20 sm:pt-28 pb-20 px-6 text-center max-w-5xl mx-auto flex flex-col items-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl md:text-5xl font-display font-bold leading-[1.15] mb-6 tracking-tight text-text-main"
        >
          Ecossistema de reprogramação neuro-vibracional e expansão de consciência
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-base md:text-lg text-text-muted max-w-2xl leading-relaxed mb-6"
        >
          Mapeamento frequencial, alinhamento de matrizes de identidade e ferramentas práticas de transformação em uma plataforma intuitiva e de alta precisão.
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center mt-6"
        >
          <a
            href={EDUZZ_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-terracotta to-gold-amber rounded-xl text-white font-bold text-sm shadow-sm hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Garantir Acesso ao Plano Matriz
          </a>
        </motion.div>
      </section>

      {/* Feature / Technology Section - 4 Quadrants */}
      <section id="tecnologia" className="relative z-10 py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl md:text-4xl font-display font-bold text-text-main mb-4">
            Metodologia & Tecnologias da Plataforma
          </h3>
          <p className="text-text-muted text-sm leading-relaxed">
            Desenvolvido para ancorar sua expansão mental, emocional, espiritual e material através de 4 pilares estruturais.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Quadrant 1 */}
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-terracotta/40 transition-colors shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-terracotta/10 border border-terracotta/20 flex items-center justify-center mb-6 text-terracotta group-hover:scale-110 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-text-main mb-3">Oráculo Quântico</h4>
            <p className="text-sm text-text-muted leading-relaxed">
              Inteligência de diagnóstico e mentoria frequencial. Analise travas emocionais, identifique autossabotagens e receba comandos precisos de contra-ataque vibracional.
            </p>
          </div>
          
          {/* Quadrant 2 */}
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-gold-amber/40 transition-colors shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-gold-amber/10 border border-gold-amber/20 flex items-center justify-center mb-6 text-gold-amber group-hover:scale-110 transition-transform">
              <Eye className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-text-main mb-3">Espaço da Metacognição</h4>
            <p className="text-sm text-text-muted leading-relaxed">
              Mecanismo prático de auto-observação, drenagem de ruído mental e ressignificação de memórias limitantes em clareza cristalina de intenção.
            </p>
          </div>

          {/* Quadrant 3 */}
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-gold-amber/40 transition-colors shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-gold-amber/10 border border-gold-amber/20 flex items-center justify-center mb-6 text-gold-amber group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-text-main mb-3">Mapeamento de Identidade</h4>
            <p className="text-sm text-text-muted leading-relaxed">
              Tradução e acompanhamento em tempo real da transição da Persona A (crenças de escassez/medo) para a Persona B (identidade de expansão e abundância).
            </p>
          </div>

          {/* Quadrant 4 */}
          <div className="bg-quantum-card border border-quantum-border p-8 rounded-3xl group hover:border-success-green/40 transition-colors shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-success-green/10 border border-success-green/20 flex items-center justify-center mb-6 text-success-green group-hover:scale-110 transition-transform">
              <Aperture className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-text-main mb-3">Meditações Guiadas & Rituais</h4>
            <p className="text-sm text-text-muted leading-relaxed">
              Áudios de reprogramação e alinhamento do campo eletromagnético (coração e mente) com sonoridade imersiva para ancoragem diária do seu salto quântico.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing / Oferta Única */}
      <section id="planos" className="relative z-10 py-20 px-6 max-w-xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-xs font-mono uppercase text-gold-amber tracking-widest font-bold mb-3">Investimento</h2>
          <h3 className="text-3xl font-display font-bold text-text-main">Plano Matriz</h3>
          <p className="text-sm text-text-muted mt-2">Sua jornada de expansão em uma única assinatura anual.</p>
        </div>

        <div className="bg-quantum-card border border-gold-amber/40 p-8 rounded-3xl relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 bg-gold-amber text-quantum-bg text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            Recomendado
          </div>
          
          <div className="text-center space-y-2 mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-text-muted">Por apenas</span>
            <p className="text-4xl md:text-5xl font-extrabold text-gold-amber tracking-tight">
              12x de R$ 99,75
            </p>
            <p className="text-sm text-text-muted">
              ou R$ 1.197,00 à vista
            </p>
            <div className="inline-block mt-2 px-3.5 py-1 rounded-full bg-gold-amber/15 border border-gold-amber/30 text-gold-amber text-xs font-bold uppercase tracking-wider">
              🎁 Condição especial com acesso completo por 12 meses
            </div>
          </div>
          
          <ul className="space-y-4 text-sm text-text-main mb-8">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-text-main">12 meses de acesso irrestrito à plataforma interativa da Egrégora Lotus.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-text-main">Acesso completo aos 4 Módulos de Sabedoria e aulas objetivas de transformação.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-text-main">Acesso ao Oráculo Quântico, Espaço da Metacognição e Mapeamento de Identidade.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-text-main">Meditações guiadas de alta frequência com tecnologia de áudio integrada.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-text-main">Suporte técnico dedicado no WhatsApp.</span>
            </li>
            <li className="flex items-start gap-3">
              <Flower className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" />
              <span className="text-gold-amber font-semibold">Bônus: Roda da Vida e Botão Ponto Zero de Emergência.</span>
            </li>
          </ul>
          
          <a
            href={EDUZZ_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-terracotta to-gold-amber text-white font-bold text-sm shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" />
            Garantir Acesso ao Plano Matriz
          </a>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="relative z-10 py-20 px-6 max-w-7xl mx-auto border-t border-quantum-border bg-overlay-soft/30">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-mono uppercase text-gold-amber tracking-widest font-bold mb-3">Provas de Transformação</h2>
          <h3 className="text-3xl font-display font-bold text-text-main">O que Dizem Nossos Alunos</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Renata's Video Testimonial Card with YouTube thumbnail */}
          <div 
            className="bg-quantum-card border border-quantum-border overflow-hidden rounded-3xl relative shadow-sm cursor-pointer hover:border-gold-amber/50 transition-all group flex flex-col"
            onClick={() => setActiveVideo({ url: 'https://youtu.be/-3HVHsyweQ8', title: 'Depoimento Renata - Egrégora Lotus' })}
          >
            <div className="relative w-full aspect-video bg-black overflow-hidden">
              <img 
                src="https://img.youtube.com/vi/-3HVHsyweQ8/maxresdefault.jpg" 
                alt="Depoimento Renata"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  // Fallback para hqdefault se maxresdefault não estiver disponível
                  (e.target as HTMLImageElement).src = 'https://img.youtube.com/vi/-3HVHsyweQ8/hqdefault.jpg';
                }}
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-gold-amber text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform pl-0.5">
                  <Play className="w-5 h-5 fill-current" />
                </div>
              </div>
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h4 className="font-bold text-text-main text-base mb-1">Depoimento da Renata</h4>
              <p className="text-xs text-text-muted mb-4">"Minha jornada de transformação profunda com a Egrégora Lotus"</p>
              <div className="mt-auto flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
              </div>
            </div>
          </div>

          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative shadow-sm">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic">
              "Achei que os processos seriam mais rápidos e fáceis. Fui me sentindo perdida, duvidando de mim e da minha capacidade, cheguei a esquecer minhas habilidades e competências, desacreditando de mim mesma. Percebi que precisava resgatar minha espiritualidade e autoconhecimento — e o curso veio ao encontro desse movimento. Hoje tenho fé e certeza que tudo dará certo. Estou no caminho!"
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative shadow-sm">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic">
              "Eu tinha dificuldade de me relacionar... muitas vezes me sentia invisível e atraía pessoas indisponíveis. Ontem eu mudei essa crença parcialmente, algo já foi integrado. Saí com amigas e percebi que os olhares foram visíveis, a abordagem também. Como se o caminho estivesse livre! Nada bloqueado."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative shadow-sm">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic">
              "Meditar, algo que eu nunca tinha feito com tanta constância, tem sido um mergulho no autoconhecimento. Menos ansiedade, menos tentativa de controle, mais presença e apreço ao que já sou, tenho e onde estou. Percebo cada vez mais que tudo está bem."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative shadow-sm">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic">
              "Tenho conseguido sair dos ciclos de dor mais rápido. Não permaneço mais no papel de vítima e sofredora."
            </p>
          </div>
          <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl relative shadow-sm">
            <div className="flex items-center gap-1 text-amber-500 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500" />)}
            </div>
            <p className="text-sm text-text-muted leading-relaxed italic">
              "De sábado pra hoje tô outra pessoa! Fiz a técnica que me ensinaram, identifiquei os padrões e as crenças. Meu nível de motivação hoje para fazer as coisas com mais leveza tá absurdo!"
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="relative z-10 py-20 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-xs font-mono uppercase text-terracotta tracking-widest font-bold mb-3">Tire suas Dúvidas</h2>
          <h3 className="text-3xl font-display font-bold text-text-main">Perguntas Frequentes</h3>
        </div>

        <div className="space-y-4">
          {[
            { q: "O que é a Egrégora?", a: "A Egrégora é um campo coletivo de consciência. Ao se conectar, você sustenta sua transformação com o apoio de uma comunidade vibracional." },
            { q: "Como funciona o acesso à plataforma?", a: "Após a compra, você recebe um e-mail com um link para criar sua senha. Basta usar o mesmo e-mail da compra para fazer login." },
            { q: "Preciso instalar algum aplicativo?", a: "Não é obrigatório. O Egrégora Lotus funciona direto no navegador. Se quiser, pode instalá-lo na tela inicial do celular (PWA) para acesso mais rápido." },
            { q: "Posso acessar pelo celular?", a: "Sim, a plataforma é 100% responsiva e funciona em qualquer dispositivo (celular, tablet ou computador)." },
            { q: "Como faço para cancelar ou pedir reembolso?", a: "Você tem até 4 dias após a compra para solicitar reembolso. Basta entrar em contato pelo e-mail suporte@nataliahalabi.com.br." },
            { q: "Preciso ter experiência com meditação?", a: "Não. As meditações são guiadas e foram desenhadas para iniciantes e praticantes avançados." },
            { q: "Como funciona o Botão Ponto Zero?", a: "O Ponto Zero é uma ferramenta de emergência (S.O.S) projetada para regular seu sistema nervoso autônomo. Em momentos de crise ou pico de estresse, a respiração guiada desativa o pânico em poucos minutos." },
            { q: "Meus dados e diários são seguros?", a: "Totalmente. Utilizamos tecnologia em nuvem com criptografia de ponta e autenticação segura para garantir que seus relatos e reflexões sejam 100% privados e confidenciais." }
          ].map((faq, i) => (
            <details key={i} className="bg-quantum-card border border-quantum-border rounded-2xl group overflow-hidden cursor-pointer hover:border-terracotta/30 transition-colors shadow-sm">
              <summary className="p-6 font-bold text-text-main flex justify-between items-center outline-none">
                {faq.q}
                <ChevronRight className="w-5 h-5 text-gold-amber group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-6 pb-6 text-sm text-text-muted leading-relaxed border-t border-quantum-border pt-4">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-text-muted py-8 border-t border-quantum-border">
        <p>© 2026 Egrégora Lotus. Todos os direitos reservados.</p>
        <p className="mt-1 opacity-70">Feito por <a href="https://connectid.com.br" target="_blank" rel="noopener noreferrer" className="hover:text-gold-amber underline">Connect ID</a></p>
      </footer>

      {/* Floating WhatsApp Button Bottom-Right */}
      <a
        data-floating-button
        href="https://wa.me/5512988287707?text=Ol%C3%A1!%20Sou%20aluno%20da%20%C3%89gr%C3%A9gora%20Lotus%20e%20preciso%20de%20suporte%20t%C3%A9cnico%20com%20a%20plataforma."
        target="_blank"
        rel="noopener noreferrer"
        title="Falar no WhatsApp"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-success-green hover:opacity-90 text-white rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-110 cursor-pointer"
      >
        <PhoneCall className="w-6 h-6 animate-pulse" />
      </a>
      <VideoModal 
        isOpen={!!activeVideo} 
        onClose={() => setActiveVideo(null)} 
        videoUrl={activeVideo?.url || ''} 
        title={activeVideo?.title || ''} 
      />
    </div>
  );
}
