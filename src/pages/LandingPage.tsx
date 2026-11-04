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
  Tag,
  ShoppingBag
} from 'lucide-react';

const TEXT_TESTIMONIALS = [
  {
    id: 'dep-renata',
    name: 'Renata',
    text: 'Achei que os processos seriam mais rápidos e fáceis. Fui me sentindo perdida, duvidando de mim e da minha capacidade, cheguei a esquecer minhas habilidades e competências. Percebi que precisava resgatar minha espiritualidade e autoconhecimento — e o curso veio ao encontro desse movimento. Hoje tenho fé e certeza que tudo dará certo.',
  },
  {
    id: 'dep-relacionamento',
    name: 'Aluna Quinto Caminho',
    text: 'Eu tinha dificuldade de me relacionar... muitas vezes me sentia invisível e atraía pessoas indisponíveis. Ontem eu mudei essa crença parcialmente, algo já foi integrado. Saí com amigas e percebi que os olhares foram visíveis, a abordagem também. Como se o caminho estivesse livre!',
  },
  {
    id: 'dep-meditacao',
    name: 'Praticante',
    text: 'Meditar, algo que eu nunca tinha feito com tanta constância, tem sido um mergulho no autoconhecimento. Menos ansiedade, menos tentativa de controle, mais presença e apreço ao que já sou, tenho e onde estou. Percebo cada vez mais que tudo está bem.',
  },
  {
    id: 'dep-ciclos',
    name: 'Aluna',
    text: 'Tenho conseguido sair dos ciclos de dor mais rápido. Não permaneço mais no papel de vítima e sofredora.',
  },
  {
    id: 'dep-motivacao',
    name: 'Praticante',
    text: 'De sábado pra hoje tô outra pessoa! Fiz a técnica que me ensinaram, identifiquei os padrões e as crenças. Meu nível de motivação hoje para fazer as coisas com mais leveza tá absurdo!',
  },
  {
    id: 'dep-trabalho',
    name: 'Caio Henrique',
    text: 'Eu mudei de trabalho. As aulas terminaram na terça, recebi uma proposta na quinta, pedi contas e essa semana comecei no novo. Saí de um cenário totalmente desmotivado, fazendo uma coisa que eu não suportava fazer, para trabalhar justamente com a parte que eu mais me identifico — e ganhando bem mais.',
  },
  {
    id: 'dep-sns',
    name: 'Lorena',
    text: 'Estive até a 4ª ou 5ª aula, pus em prática a regulação do SNS e a metacognição e comecei a manifestar: dinheiro inesperado no meio de uma viagem, minha mudança de Portugal para Itália e o alinhamento de TODOS (até meu filho atleta, que me chamava de doida, começou a meditar). Ufa, foi isso!',
  },
  {
    id: 'dep-cura',
    name: 'Aluna Quinto Caminho',
    text: 'Meu pai em um primeiro exame constava câncer no fígado. A médica disse que se não fosse, era um milagre. Após 2 meses de exercícios, ele repetiu o exame: zero câncer. Está hoje super saudável e bem.',
  },
  {
    id: 'dep-fe',
    name: 'Aluna Quinto Caminho',
    text: 'Nat, foi incrível viver essas 7 semanas com você. Sua técnica é maravilhosa. Vi seu Instagram por acaso, não te seguia, comprei "do nada" e foi o universo que te mandou. Agora espero a Egrégora.',
  },
  {
    id: 'dep-algoritmo',
    name: 'Patrícia',
    text: 'Esse curso tá muito sintonizado comigo! As dúvidas dos exercícios foram respondidas. Esse algoritmo é ouro!',
  },
  {
    id: 'dep-libertador',
    name: 'Gabi',
    text: 'É mesmo! Nat entregando tudooo! Era exatamente o que eu procurava.',
  },
];

const PRINT_TESTIMONIALS = [
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791312193/dep1.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791297468/WhatsApp_Image_2026-10-06_at_11.27.51_1.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791297468/WhatsApp_Image_2026-10-06_at_11.27.51_2.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791312727/WhatsApp_Image_2026-10-06_at_11.27.51_3.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791312338/WhatsApp_Image_2026-10-06_at_11.27.51_4.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791297468/WhatsApp_Image_2026-10-06_at_11.27.51.jpg',
  'https://res.cloudinary.com/omdvcma9/image/upload/v1791297468/WhatsApp_Image_2026-10-06_at_11.31.07.jpg',
];

const MODULES = [
  {
    icon: Compass,
    title: 'Oráculo Quântico',
    subtitle: 'Diagnóstico e Mentoria Frequencial',
    description: 'Inteligência de diagnóstico que analisa travas emocionais, identifica autossabotagens e entrega comandos precisos de contra-ataque vibracional. Disponível 24h por dia.',
  },
  {
    icon: Brain,
    title: 'Espaço da Metacognição',
    subtitle: 'Neurociência Prática',
    description: 'Mecanismo de auto-observação, drenagem de ruído mental e ressignificação de memórias limitantes em clareza cristalina de intenção. Exercícios guiados em aulas gravadas.',
  },
  {
    icon: Dna,
    title: 'Mapeamento de Identidade',
    subtitle: 'Transição da Persona A para Persona B',
    description: 'Tradução em tempo real da transição da Persona A (crenças de escassez e medo) para a Persona B (identidade de expansão e abundância). Tudo monitorado dentro da plataforma.',
  },
  {
    icon: Heart,
    title: 'Meditações Guiadas & Rituais',
    subtitle: 'Áudios de Reprogramação',
    description: 'Aulas em áudio e vídeo com sonoridade imersiva para ancoragem diária do seu salto quântico. Acesso ilimitado durante 12 meses.',
  },
];

const COURSE_MODULES = [
  { number: '1', title: 'Desbloqueio Biológico', desc: 'Aulas gravadas sobre regulação do sistema nervoso, cortisol e desativação do modo sobrevivência.' },
  { number: '2', title: 'Reconfiguração do Campo', desc: 'Aulas gravadas para identificar e reescrever crenças limitantes, memórias e padrões automáticos.' },
  { number: '3', title: 'Conexão e Expansão', desc: 'Aulas gravadas sobre identidade vibracional, propósito e ancoragem da nova frequência.' },
  { number: '4', title: 'Meditações Quânticas', desc: 'Práticas guiadas em áudio e vídeo para reprogramação diária e elevação do campo eletromagnético.' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAppContext();
  const [forcePWAInstall, setForcePWAInstall] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showPrintsModal, setShowPrintsModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [showStickyCTA, setShowStickyCTA] = useState(false);

  // 🖤 LINK ATUALIZADO COM O CUPOM SUPERBLACK
  const EDUZZ_CHECKOUT_URL = 'https://sun.eduzz.com/39ZRQKKOWE?cupom=SUPERBLACK';

  useEffect(() => {
    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as any).standalone === true;
    setIsStandalone(checkStandalone);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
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

  const FAQ_ITEMS = [
    { q: 'O que é a Egrégora Lotus?', a: 'A Egrégora Lotus é um ecossistema de reprogramação neuro-vibracional. Une física quântica aplicada, neurociência e prática diária para você transformar padrões mentais e emocionais na raiz — não apenas na superfície.' },
    { q: 'As aulas são gravadas ou ao vivo?', a: 'Todas as aulas do Plano Matriz são gravadas e ficam disponíveis durante os 12 meses de acesso. Você assiste quando quiser, quantas vezes precisar. Além das aulas gravadas, você tem acesso às ferramentas interativas (Oráculo, Metacognição, Mapeamento de Identidade) e às meditações guiadas.' },
    { q: 'Por quanto tempo tenho acesso?', a: 'O Plano Matriz dá acesso completo à plataforma por 12 meses a partir da data da compra. Após esse período, você pode renovar.' },
    { q: 'Como funciona o acesso?', a: 'Após a compra, você recebe um e-mail com um link para criar sua senha. Basta usar o mesmo e-mail da compra para fazer login.' },
    { q: 'Posso acessar pelo celular?', a: 'Sim. A plataforma é 100% responsiva e funciona em qualquer dispositivo. Você também pode instalá-la na tela inicial do celular (PWA) para acesso mais rápido.' },
    { q: 'Preciso ter experiência com meditação?', a: 'Não. As meditações são guiadas e foram desenhadas para iniciantes e praticantes avançados.' },
    { q: 'Como funciona o Botão Ponto Zero?', a: 'O Ponto Zero é uma ferramenta de emergência (SOS) para regular seu sistema nervoso. Em momentos de crise ou pico de estresse, a respiração guiada desativa o pânico em poucos minutos.' },
    { q: 'Meus dados e diários são seguros?', a: 'Totalmente. Usamos criptografia de ponta e autenticação segura. Seus relatos são 100% privados e confidenciais.' },
    { q: 'Como faço para cancelar ou pedir reembolso?', a: 'Você tem até 4 dias após a compra para solicitar reembolso. Basta entrar em contato pelo e-mail suporte@nataliahalabi.com.br.' },
  ];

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

      <section className="relative z-10 py-16 px-6 max-w-4xl mx-auto">
        <div className="bg-gradient-to-br from-violet-purple/10 via-transparent to-terracotta/10 border border-white/10 rounded-3xl p-8 md:p-12">
          <h3 className="text-xs font-mono uppercase text-gold-amber tracking-widest font-bold mb-6 text-center">Você se reconhece em algum destes?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-white/80">
            <div className="flex items-start gap-3"><span className="text-neon-cyan mt-1 shrink-0">•</span><p>Já leu todos os livros, fez cursos, tentou mudar — e a realidade insiste em voltar ao mesmo padrão.</p></div>
            <div className="flex items-start gap-3"><span className="text-neon-cyan mt-1 shrink-0">•</span><p>Sente que existe um "teto invisível" no trabalho, no dinheiro ou nos relacionamentos.</p></div>
            <div className="flex items-start gap-3"><span className="text-neon-cyan mt-1 shrink-0">•</span><p>Começa animado e, em poucos dias, volta ao looping antigo de ansiedade, escassez ou desmotivação.</p></div>
            <div className="flex items-start gap-3"><span className="text-neon-cyan mt-1 shrink-0">•</span><p>Sente que precisa de algo mais profundo: não só técnica, mas <strong className="text-white">reprogramação na raiz</strong>.</p></div>
          </div>
          <p className="text-center text-xs text-white/50 mt-8 italic">Se você se reconhece em pelo menos 2 destes, continue lendo.</p>
        </div>
      </section>

      <section id="metodologia" className="relative z-10 py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-mono uppercase text-violet-400 tracking-widest font-bold mb-3">Tecnologia Vibracional Projetada</h2>
          <h3 className="text-3xl font-display font-bold text-white mb-4">Quatro pilares para a sua expansão mental, emocional, espiritual e material</h3>
          <p className="text-white/60 text-sm">Uma plataforma com aulas gravadas, ferramentas de diagnóstico e prática diária. Tudo integrado.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {MODULES.map((mod, i) => (
            <div key={i} className="bg-white/5 border border-white/10 p-6 rounded-3xl group hover:border-violet-500/50 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 text-violet-400 group-hover:scale-110 transition-transform">
                <mod.icon className="w-6 h-6" />
              </div>
              <p className="text-[10px] font-mono uppercase text-neon-cyan tracking-widest font-bold mb-1">{mod.subtitle}</p>
              <h4 className="text-lg font-bold text-white mb-3">{mod.title}</h4>
              <p className="text-sm text-white/60 leading-relaxed">{mod.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="aulas" className="relative z-10 py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Aulas Gravadas</h2>
          <h3 className="text-3xl font-display font-bold text-white mb-4">4 módulos completos, no seu ritmo</h3>
          <p className="text-white/60 text-sm">Todo o conteúdo fica disponível durante os <strong className="text-white">12 meses de acesso</strong>. Assista quando quiser, quantas vezes precisar.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {COURSE_MODULES.map((mod) => (
            <div key={mod.number} className="flex gap-4 p-6 bg-white/5 border border-white/10 rounded-3xl hover:border-neon-cyan/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-neon-cyan/10 flex items-center justify-center text-neon-cyan font-display font-bold text-lg shrink-0">{mod.number}</div>
              <div>
                <h4 className="text-base font-bold text-white mb-1.5">{mod.title}</h4>
                <p className="text-sm text-white/60 leading-relaxed">{mod.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="depoimentos" className="relative z-10 py-20 px-6 max-w-7xl mx-auto border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Provas de Transformação</h2>
          <h3 className="text-3xl font-display font-bold text-white">O que dizem nossos alunos</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEXT_TESTIMONIALS.slice(0, 3).map((dep) => (
            <div key={dep.id} className="bg-white/5 border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center gap-1 text-amber-400 mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}</div>
              <p className="text-sm text-white/80 leading-relaxed italic mb-4">"{dep.text}"</p>
              <p className="text-xs text-neon-cyan font-semibold">— {dep.name}</p>
            </div>
          ))}
        </div>
      </section>

            <section id="planos" className="relative z-10 py-20 px-6 max-w-xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Condição Exclusiva</h2>
          <h3 className="text-3xl font-display font-bold text-white">Plano Matriz — Black November</h3>
          <p className="text-sm text-white/60 mt-2">12 meses de acesso completo com condições inéditas nesta temporada.</p>
        </div>
        
        {/* 🖤 CAIXA DE PREÇO COM ANIMAÇÃO QUÂNTICA */}
        <div className="bg-[#0a0614] border-2 border-neon-cyan/30 p-8 rounded-3xl relative overflow-hidden animate-quantum-glow">
          
          {/* Efeito de energia passando no fundo */}
          <div className="absolute inset-0 opacity-10 pointer-events-none animate-energy-flow" 
               style={{ backgroundImage: 'linear-gradient(90deg, transparent, #d4af37, transparent)' }} />

          <div className="absolute top-0 right-0 bg-gradient-to-r from-violet-purple to-neon-cyan text-white text-[10px] font-bold px-4 py-1.5 rounded-bl-xl uppercase tracking-wider shadow-md z-10">
            Super Black 🖤
          </div>
          
          <div className="mb-8 text-center relative z-10">
            <p className="text-xs text-neon-cyan font-semibold mb-1 uppercase tracking-wider">Investimento com Desconto Especial</p>
            <div className="flex flex-col items-center justify-center gap-1">
              <span className="text-sm text-white/40 line-through">De R$ 1.197,00</span>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-sm text-white/60 font-medium">12x</span>
                <span className="text-5xl font-display font-extrabold text-white drop-shadow-[0_0_15px_rgba(212,175,55,0.5)]">R$ 103,17</span>
              </div>
              <p className="text-xs text-white/60 mt-1">ou <strong className="text-neon-cyan">R$ 997,00 à vista</strong> no PIX</p>
              <p className="text-[10px] text-gold-amber mt-2 font-semibold bg-gold-amber/10 px-3 py-1 rounded-full border border-gold-amber/20">Use o cupom: SUPERBLACK</p>
            </div>
          </div>
          
          <ul className="space-y-4 text-sm text-white/80 mb-8 relative z-10">
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span><strong className="text-white">12 meses de acesso</strong> à plataforma completa.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span><strong className="text-white">4 módulos com aulas gravadas</strong> (assista quando quiser).</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Oráculo Quântico, Espaço da Metacognição e Mapeamento de Identidade.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Meditações guiadas de alta frequência com tecnologia de áudio integrada.</span></li>
            <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-neon-cyan shrink-0 mt-0.5" /><span>Suporte técnico dedicado no WhatsApp.</span></li>
            <li className="flex items-start gap-3"><Sparkles className="w-5 h-5 text-gold-amber shrink-0 mt-0.5" /><span className="text-gold-amber font-medium">Bônus Exclusivo Black November: Roda da Vida e Botão Ponto Zero (SOS).</span></li>
          </ul>
          
          {/* 🖤 BOTÃO COM EFEITO RESPIRATÓRIO */}
          <button 
            onClick={handleBuyClick} 
            className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-violet-purple via-neon-cyan to-violet-purple text-[#070510] font-extrabold text-sm hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2 relative z-10 animate-breathe"
          >
            Garantir Oferta de Black November
            <ArrowRight className="w-4 h-4" />
          </button>
          
          <p className="text-center text-[11px] text-white/50 mt-4 flex items-center justify-center gap-1.5 relative z-10">
            <ShieldCheck className="w-3.5 h-3.5 text-neon-cyan" />
            Garantia de 4 dias após a compra
          </p>
        </div>
      </section>

      <section className="relative z-10 py-16 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Mais Provas</h2>
          <h3 className="text-3xl font-display font-bold text-white">Histórias de quem já viveu o salto</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEXT_TESTIMONIALS.slice(3).map((dep) => (
            <div key={dep.id} className="bg-white/5 border border-white/10 p-6 rounded-3xl">
              <div className="flex items-center gap-1 text-amber-400 mb-4">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}</div>
              <p className="text-sm text-white/80 leading-relaxed italic mb-4">"{dep.text}"</p>
              <p className="text-xs text-neon-cyan font-semibold">— {dep.name}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-12">
          <button onClick={() => setShowPrintsModal(true)} className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 border border-neon-cyan/30 hover:border-neon-cyan/60 text-neon-cyan rounded-2xl font-semibold text-sm transition-all cursor-pointer group">
            <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Ver mais {PRINT_TESTIMONIALS.length} depoimentos reais (prints)
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      <section className="relative z-10 py-20 px-6 max-w-3xl mx-auto border-t border-white/5">
        <div className="text-center mb-14">
          <h2 className="text-xs font-mono uppercase text-neon-cyan tracking-widest font-bold mb-3">Dúvidas Frequentes</h2>
          <h3 className="text-3xl font-display font-bold text-white">Tire suas dúvidas</h3>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <details key={i} className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer hover:bg-white/5 transition-colors">
                <span className="text-sm font-semibold text-white">{item.q}</span>
                <ChevronRight className="w-4 h-4 text-neon-cyan shrink-0 group-open:rotate-90 transition-transform" />
              </summary>
              <div className="px-5 pb-5 pt-0 text-sm text-white/70 leading-relaxed">{item.a}</div>
            </details>
          ))}
        </div>
      </section>

      <section className="relative z-10 py-24 px-6 max-w-3xl mx-auto text-center">
        <div className="bg-gradient-to-br from-violet-purple/20 via-black/60 to-neon-cyan/20 border border-white/10 rounded-3xl p-10 md:p-14">
          <Sparkles className="w-10 h-10 text-gold-amber mx-auto mb-6" />
          <h3 className="text-3xl md:text-4xl font-display font-bold text-white mb-4 leading-tight">
            A cada dia sem reprogramar,
            <br />
            você continua atraindo a mesma realidade.
          </h3>
          <p className="text-white/70 text-sm md:text-base max-w-lg mx-auto leading-relaxed mb-8">
            Você já tentou de tudo. Agora é hora de ir na raiz. Garanta sua vaga no Plano Matriz e comece hoje a transição para a Persona B.
          </p>
          <button onClick={handleBuyClick} className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-violet-purple to-neon-cyan rounded-xl text-white font-bold text-sm shadow-[0_0_30px_rgba(0,242,254,0.4)] hover:scale-105 transition-all cursor-pointer">
            <Zap className="w-4 h-4" />
            Quero minha vaga agora
          </button>
          <p className="text-[11px] text-white/40 mt-4">12x R$ 103,17 ou R$ 997,00 à vista · Garantia de 4 dias</p>
        </div>
      </section>

      <a
        href="https://wa.me/5512988287707?text=Ol%C3%A1%2C%20estou%20na%20landing%20page%20do%20portal%20Egr%C3%A9gora%20L%C3%B3tus.%20Estou%20com%20d%C3%BAvidas."
        target="_blank"
        rel="noopener noreferrer"
        title="Falar no WhatsApp"
        className="fixed bottom-24 right-6 z-40 w-14 h-14 bg-emerald-500 hover:bg-emerald-400 text-white rounded-full flex items-center justify-center shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all hover:scale-110 cursor-pointer"
      >
        <PhoneCall className="w-6 h-6 animate-pulse" />
      </a>

      {showPrintsModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-white">Prints de Depoimentos Reais</h3>
                <p className="text-xs text-white/60">Conversas reais de alunos no WhatsApp</p>
              </div>
              <button onClick={() => setShowPrintsModal(false)} className="p-2 text-white/60 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {PRINT_TESTIMONIALS.map((url, i) => (
                <button
                  key={i}
                  onClick={() => setLightboxImage(url)}
                  className="group relative bg-white/5 border border-white/10 hover:border-neon-cyan/50 rounded-2xl overflow-hidden transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <img
                    src={url}
                    alt={`Depoimento ${i + 1}`}
                    className="w-full h-auto object-cover group-hover:opacity-90 transition-opacity"
                    loading="lazy"
                  />
                  <div
                    className="absolute top-0 left-0 right-0 h-[18%] pointer-events-none"
                    style={{
                      WebkitBackdropFilter: 'blur(14px)',
                      backdropFilter: 'blur(14px)',
                      backgroundColor: 'rgba(0,0,0,0.35)',
                      maskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent 100%)',
                    }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {lightboxImage && (
          <div
            className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setLightboxImage(null)}
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 p-3 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="relative max-w-full max-h-[90vh] flex items-center justify-center">
              <motion.img
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                src={lightboxImage}
                alt="Depoimento ampliado"
                className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
              <div
                className="absolute top-0 left-0 right-0 h-[12%] rounded-t-2xl pointer-events-none"
                style={{
                  WebkitBackdropFilter: 'blur(16px)',
                  backdropFilter: 'blur(16px)',
                  backgroundColor: 'rgba(0,0,0,0.4)',
                  maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
                  WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
                }}
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </AnimatePresence>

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

      <footer className="text-center text-xs text-white/40 py-10 border-t border-white/5 mt-10">
        <p>© 2026 Egrégora Lotus. Todos os direitos reservados.</p>
        <p className="mt-1">Feito por <a href="https://connectid.com.br" target="_blank" rel="noopener noreferrer" className="hover:text-neon-cyan underline">Connect ID</a></p>
      </footer>
    </div>
  );
}
