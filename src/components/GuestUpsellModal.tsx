import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  X, 
  Lock, 
  BrainCircuit, 
  Calendar, 
  Headphones, 
  Zap,
  LogIn
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GuestUpsellModalProps {
  isOpen: boolean;
  onClose: () => void;
  isExpired?: boolean;
}

export default function GuestUpsellModal({
  isOpen,
  onClose,
  isExpired = false
}: GuestUpsellModalProps) {
  const navigate = useNavigate();

  const rawEduzzUrl = (import.meta as any).env.VITE_EDUZZ_CHECKOUT_URL || 'https://sun.eduzz.com/2281896';
  const checkoutUrl = rawEduzzUrl.includes('?') 
    ? `${rawEduzzUrl}&cupom=LOTUS30` 
    : `${rawEduzzUrl}?cupom=LOTUS30`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 max-w-xl w-full relative shadow-[0_20px_60px_rgba(0,0,0,0.9)] my-auto text-left"
          >
            {/* Close button (only when not strictly expired) */}
            {!isExpired && (
              <button
                type="button"
                onClick={onClose}
                className="absolute top-5 right-5 p-2 rounded-full bg-quantum-bg/80 hover:bg-quantum-elevated border border-quantum-border text-text-muted hover:text-text-main transition-all cursor-pointer"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {/* Header Badge */}
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold-amber/10 border border-gold-amber/30 text-gold-amber">
                <Sparkles className="w-3.5 h-3.5" />
                {isExpired ? 'Demonstração Concluída' : 'Acesso Exclusivo para Alunos'}
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-display font-bold text-text-main mb-2">
              {isExpired 
                ? 'Seu tempo de demonstração como Visitante encerrou'
                : 'Desbloqueie o Acesso Completo ao Plano Matriz'}
            </h2>
            <p className="text-sm text-text-muted mb-6 leading-relaxed">
              {isExpired
                ? 'Para continuar sua jornada de reprogramação quântica e ter acesso ilimitado a todas as ferramentas e aulas, torne-se um membro oficial.'
                : 'O modo visitante oferece uma prévia rápida. Tenha acesso irrestrito a todos os módulos, ferramentas de IA e encontros ao vivo.'}
            </p>

            {/* Deliverables List */}
            <div className="space-y-2.5 mb-6 bg-quantum-bg/60 border border-quantum-border rounded-2xl p-4">
              <div className="flex items-start gap-2.5 text-xs text-text-main">
                <CheckCircle2 className="w-4 h-4 text-gold-amber shrink-0 mt-0.5" />
                <span><strong>12 Encontros ao Vivo Quinzenais</strong> com a mentora Natalia Contilo</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-text-main">
                <CheckCircle2 className="w-4 h-4 text-gold-amber shrink-0 mt-0.5" />
                <span><strong>12 Meses de Acesso</strong> a todos os 4 Módulos da Jornada</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-text-main">
                <CheckCircle2 className="w-4 h-4 text-gold-amber shrink-0 mt-0.5" />
                <span><strong>As 3 Ferramentas de IA Liberadas:</strong> Oráculo Quântico, Metacognição e Identidade</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-text-main">
                <CheckCircle2 className="w-4 h-4 text-gold-amber shrink-0 mt-0.5" />
                <span><strong>Player de Frequências & Meditações</strong> Quânticas com Coerência</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-text-main">
                <CheckCircle2 className="w-4 h-4 text-gold-amber shrink-0 mt-0.5" />
                <span><strong>Comunidade Egrégora Lotus</strong> & Suporte Contínuo</span>
              </div>
            </div>

            {/* Pricing Section (Task 10 conformant) */}
            <div className="text-center space-y-2 mb-6 p-4 rounded-2xl bg-quantum-elevated border border-gold-amber/30">
              <p className="text-3xl md:text-4xl font-bold text-text-main">
                R$ 1.197<span className="text-lg">,00</span>
              </p>
              <p className="text-xs text-text-muted">
                ou 12x de R$ 99,75
              </p>
              <div className="inline-block px-3 py-1 rounded-full bg-gold-amber/10 border border-gold-amber/30 text-gold-amber text-[11px] font-bold uppercase tracking-wider">
                🎁 Condição de Lançamento aplicada no checkout (Cupom LOTUS30)
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 bg-gradient-to-r from-terracotta to-gold-amber text-white hover:opacity-95 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-center"
              >
                <span>Garantir Acesso ao Plano Matriz</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-xs text-gold-amber hover:underline flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Já é aluno? Fazer login</span>
                </button>

                {isExpired && (
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="text-xs text-text-muted hover:text-text-main transition-colors cursor-pointer"
                  >
                    Ver detalhes na Landing Page
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
