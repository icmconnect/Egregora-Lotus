import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function EchoTestAlert() {
  const navigate = useNavigate();
  const { state } = useAppContext();
  
  const echoTest = state.latestEchoTest;
  
  // O botão aparece no Dashboard apenas se o Teste do Eco não foi configurado ainda OU se algum dos horários agendados está ativo
  if (echoTest && echoTest.active === false) {
    return null;
  }

  return (
    <button
      onClick={() => navigate('/app/modulo-1')}
      className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold rounded-xl transition-all"
    >
      <ShieldAlert className="w-4 h-4" />
      <span>Configurar Teste do Eco</span>
    </button>
  );
}
