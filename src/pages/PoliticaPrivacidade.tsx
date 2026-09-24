import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

export default function PoliticaPrivacidade() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-quantum-bg text-text-main p-6 sm:p-12">
      <div className="max-w-3xl mx-auto bg-quantum-card p-8 rounded-3xl border border-quantum-border">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-xs text-text-muted hover:text-gold-amber transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="text-center mb-8">
            <LotusLogo size="md" />
        </div>

        <h1 className="text-3xl font-display font-bold mb-6 text-gold-amber">Política de Privacidade - Egrégora Lotus</h1>

        <section className="space-y-4 text-sm text-text-muted leading-relaxed">
          <p>Esta Política de Privacidade descreve como coletamos, usamos e protegemos suas informações pessoais ao utilizar nosso aplicativo.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">1. Coleta de Dados</h2>
          <p>Coletamos informações necessárias para fornecer nossos serviços, incluindo seu nome, e-mail de compra e dados de interação com o aplicativo (check-ins, progresso nas jornadas). Não compartilhamos seus dados pessoais com terceiros.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">2. Uso dos Dados</h2>
          <p>Utilizamos os dados coletados para personalizar sua experiência, monitorar seu progresso na jornada e enviar comunicações importantes relacionadas ao funcionamento da plataforma.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">3. Segurança</h2>
          <p>Protegemos seus dados utilizando tecnologias de ponta, incluindo autenticação via Firebase e criptografia de tráfego, garantindo que suas informações sensíveis permaneçam seguras.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">4. Direitos do Usuário</h2>
          <p>Você tem o direito de solicitar a exclusão de seus dados a qualquer momento. Basta entrar em contato conosco através de nossos canais oficiais.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">5. Contato</h2>
          <p>Para dúvidas, suporte ou solicitações relacionadas a seus dados, entre em contato através do e-mail: <a href="mailto:suporte@nataliahalabi.com.br" className="text-gold-amber hover:underline">suporte@nataliahalabi.com.br</a>.</p>
        </section>
      </div>
    </div>
  );
}
