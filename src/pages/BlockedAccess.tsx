import React from 'react';
import { Lock, ArrowRight, Sparkles, LogOut } from 'lucide-react';
import { logout } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

interface Props {
  reason: 'blocked' | 'expired';
}

export default function BlockedAccess({ reason }: Props) {
  const isExpired = reason === 'expired';
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    } finally {
      navigate('/login');
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-quantum-bg">
      <div className="bg-quantum-card border border-quantum-border rounded-3xl p-8 max-w-lg w-full text-center shadow-[0_20px_50px_rgba(0,0,0,0.6)] relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-amber-400" />
        </div>
        
        <h1 className="text-2xl font-display font-bold text-text-main mb-3">
          {isExpired ? 'Sua jornada aguarda renovação' : 'Seu acesso ainda não foi liberado'}
        </h1>
        
        <p className="text-text-muted mb-6 leading-relaxed">
          {isExpired 
            ? 'Seu acesso de 12 meses chegou ao fim. Renove para continuar sua transição frequencial.'
            : 'Se você acabou de comprar, aguarde alguns minutos e faça login novamente com o mesmo email. Se ainda não comprou, escolha seu plano abaixo.'}
        </p>
        
        <a
          href="https://sun.eduzz.com/39ZRQKKOWE?cupom=PREVENDA"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-bold rounded-2xl hover:opacity-90 transition-all shadow-lg mb-3 cursor-pointer"
        >
          <Sparkles className="w-5 h-5" />
          {isExpired ? 'Renovar Plano Matriz' : 'Garantir Acesso ao Plano Matriz'}
          <ArrowRight className="w-5 h-5" />
        </a>
        
        <div className="mt-6 pt-6 border-t border-quantum-border text-left">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gold-amber mb-3">
            Já comprou com outro email?
          </h4>
          <ol className="text-xs text-text-muted space-y-2 list-decimal list-inside">
            <li>Saia desta conta (botão "Sair" abaixo)</li>
            <li>Faça login novamente com o <strong className="text-text-main">email usado na compra</strong></li>
            <li>Seu acesso será liberado automaticamente</li>
          </ol>
          <p className="text-xs text-text-muted mt-3 italic">
            Não lembra com qual email comprou? Verifique no seu email de confirmação da Eduzz.
          </p>
        </div>

        <div className="pt-6">
          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 text-xs font-semibold text-text-muted hover:text-text-main transition-colors py-2 px-4 rounded-xl hover:bg-white/5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair desta conta
          </button>
        </div>
      </div>
    </div>
  );
}
