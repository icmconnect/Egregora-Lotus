import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

export default function TermosServico() {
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

        <h1 className="text-3xl font-display font-bold mb-6 text-gold-amber">Termos de Serviço - Egrégora Lotus</h1>

        <section className="space-y-4 text-sm text-text-muted leading-relaxed">
          <h2 className="text-xl font-bold text-text-main pt-4">1. Descrição do Serviço</h2>
          <p>O Egrégora Lotus é uma plataforma digital focada em técnicas de reprogramação neuro-vibracional e expansão da consciência, destinada ao uso pessoal do aluno.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">2. Uso Permitido</h2>
          <p>Ao acessar este serviço, você concorda em utilizá-lo apenas para seus propósitos pessoais e conforme permitido por estes termos. É proibido compartilhar seu acesso, copiar conteúdos ou utilizar a plataforma para fins comerciais.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">3. Assinatura e Pagamento</h2>
          <p>O acesso à plataforma é liberado automaticamente após a confirmação da compra realizada através da plataforma Eduzz.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">4. Política de Reembolso</h2>
          <p>Garantimos o prazo de 4 dias para solicitação de reembolso, conforme estipulado no ato da compra.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">5. Propriedade Intelectual</h2>
          <p>Todo o conteúdo, design e marca Egrégora Lotus são de propriedade exclusiva da Egrégora Lotus. A reprodução sem autorização é estritamente proibida.</p>

          <h2 className="text-xl font-bold text-text-main pt-4">6. Limitação de Responsabilidade</h2>
          <p>O Egrégora Lotus é uma ferramenta de auxílio ao desenvolvimento pessoal e não substitui, em hipótese alguma, tratamento médico, psicológico ou psiquiátrico profissional.</p>
        </section>
      </div>
    </div>
  );
}
