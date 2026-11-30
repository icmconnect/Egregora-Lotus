import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle2, AlertTriangle, CreditCard, Users, Mail, Ban } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

export default function TermosServico() {
  return (
    <div className="min-h-screen bg-quantum-bg text-text-main">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            to="/login"
            className="p-2 rounded-xl bg-quantum-card border border-quantum-border hover:bg-quantum-elevated transition-colors"
            title="Voltar"
          >
            <ArrowLeft className="w-5 h-5 text-gold-amber" />
          </Link>
          <LotusLogo size="sm" />
          <div>
            <h1 className="text-2xl font-display font-bold text-text-main">Termos de Serviço</h1>
            <p className="text-xs text-text-muted">Última atualização: 13 de outubro de 2026</p>
          </div>
        </div>

        {/* Intro */}
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 space-y-6">
          <p className="text-sm leading-relaxed text-text-muted">
            Bem-vindo(a) à <strong className="text-text-main">Egrégora Lotus</strong>. Ao adquirir o Plano Matriz e acessar esta plataforma, você concorda com os termos descritos abaixo. Leia com atenção antes de usar o serviço.
          </p>

          {/* 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gold-amber" />
              1. Sobre o serviço
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              A Egrégora Lotus é uma plataforma digital de <strong className="text-text-main">reprogramação neuro-vibracional e desenvolvimento pessoal</strong>, com aulas gravadas, meditações guiadas, ferramentas interativas (Oráculo Quântico, Metacognição, Mapeamento de Identidade, Roda da Vida) e recursos de acompanhamento.
            </p>
            <p className="text-sm text-text-muted leading-relaxed">
              O plano contratado dá acesso à plataforma por <strong className="text-text-main">12 meses</strong> a partir da data da compra, renovável mediante nova aquisição.
            </p>
          </section>

          {/* 2 - AVISO IMPORTANTE */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-gold-amber" />
              2. Aviso importante de saúde
            </h2>
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-2">
              <p className="text-sm text-text-muted leading-relaxed">
                <strong className="text-text-main">Este aplicativo NÃO substitui tratamento médico, psicológico, psiquiátrico ou qualquer outro cuidado clínico profissional.</strong>
              </p>
              <p className="text-sm text-text-muted leading-relaxed">
                O conteúdo oferecido é de natureza educacional e de desenvolvimento pessoal. Em caso de sintomas físicos ou emocionais, procure um profissional de saúde qualificado.
              </p>
            </div>
          </section>

          {/* 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-gold-amber" />
              3. Pagamento e reembolso
            </h2>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li>O pagamento é processado pela plataforma <strong className="text-text-main">Eduzz</strong>.</li>
              <li><strong className="text-text-main">Reembolso:</strong> você tem até <strong>7 dias corridos</strong> após a compra para solicitar reembolso integral, conforme previsto no Código de Defesa do Consumidor (art. 49).</li>
              <li>Após este prazo, não haverá devolução de valores pagos.</li>
              <li>O acesso é pessoal e intransferível.</li>
            </ul>
          </section>

          {/* 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Users className="w-5 h-5 text-gold-amber" />
              4. Uso da conta
            </h2>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li>O acesso é <strong className="text-text-main">individual e pessoal</strong>. O compartilhamento do login com terceiros é proibido.</li>
              <li>É sua responsabilidade manter a senha em segurança.</li>
              <li>Você é o único responsável pelas informações que registra nos diários, check-ins e interações com o Oráculo.</li>
              <li>A Egrégora Lotus se reserva o direito de suspender o acesso em caso de uso indevido.</li>
            </ul>
          </section>

          {/* 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Ban className="w-5 h-5 text-gold-amber" />
              5. O que NÃO é permitido
            </h2>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li>Copiar, redistribuir, revender ou compartilhar o conteúdo (aulas, meditações, textos) sem autorização.</li>
              <li>Usar a plataforma para fins ilegais ou prejudiciais a terceiros.</li>
              <li>Compartilhar a conta com amigos, familiares ou terceiros.</li>
              <li>Fazer uso comercial do conteúdo sem contrato específico.</li>
            </ul>
          </section>

          {/* 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <FileText className="w-5 h-5 text-gold-amber" />
              6. Propriedade intelectual
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Todo o conteúdo da plataforma — textos, aulas, meditações, imagens, marca, metodologia e materiais complementares — é de propriedade exclusiva da Egrégora Lotus e da mentora Natalia Halabi. É proibida qualquer reprodução, cópia ou uso comercial sem autorização expressa por escrito.
            </p>
          </section>

          {/* 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main">
              7. Isenção de responsabilidade
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              A Egrégora Lotus oferece ferramentas de autoconhecimento e desenvolvimento pessoal. Os resultados variam de pessoa para pessoa e dependem do engajamento individual. <strong className="text-text-main">Não garantimos resultados específicos</strong>, pois se tratam de processos subjetivos de transformação pessoal.
            </p>
          </section>

          {/* 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main">
              8. Suporte
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Oferecemos suporte técnico via WhatsApp e e-mail para dúvidas relacionadas ao funcionamento da plataforma:
            </p>
            <div className="bg-quantum-bg border border-quantum-border rounded-2xl p-4 text-sm space-y-2">
              <p><strong className="text-text-main">E-mail:</strong> suporte@lotus.nataliahalabi.com.br</p>
              <p><strong className="text-text-main">WhatsApp:</strong> (12) 98828-7707</p>
            </div>
          </section>

          {/* 9 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main">
              9. Aceitação dos termos
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Ao adquirir o Plano Matriz e acessar a plataforma, você declara ter lido, compreendido e aceito integralmente estes Termos de Serviço, bem como a nossa Política de Privacidade.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-text-muted mt-8">
          <p>Egrégora Lotus — Reprogramação Neuro-Vibracional</p>
          <p className="mt-1">© {new Date().getFullYear()} Todos os direitos reservados.</p>
        </div>
      </div>
    </div>
  );
}
