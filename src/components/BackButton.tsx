import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

interface BackButtonProps {
  /** Destino fixo. Se ausente, usa navigate(-1) com fallback para /app. */
  to?: string;
  /** Callback customizado. Tem prioridade sobre `to` e navigate(-1). */
  onBack?: () => void;
  /** Texto ao lado do ícone. Padrão: "Voltar". */
  label?: string;
  /** Classes adicionais. */
  className?: string;
}

export default function BackButton({ to, onBack, label = 'Voltar', className }: BackButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onBack) { onBack(); return; }
    if (to) { navigate(to); return; }
    if (window.history.length > 1) { navigate(-1); } else { navigate('/app'); }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-muted hover:text-gold-amber transition-colors px-3 py-1.5 rounded-lg border border-transparent hover:border-gold-amber/30 hover:bg-gold-amber/5 mb-4 cursor-pointer',
        className
      )}
    >
      <ArrowLeft className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}
