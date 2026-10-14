import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Lock, Eye, Database, Users, Mail } from 'lucide-react';
import LotusLogo from '../components/LotusLogo';

export default function PoliticaPrivacidade() {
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
            <h1 className="text-2xl font-display font-bold text-text-main">Política de Privacidade</h1>
            <p className="text-xs text-text-muted">Última atualização: 13 de outubro de 2026</p>
          </div>
        </div>

        {/* Intro */}
        <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 md:p-8 space-y-6">
          <p className="text-sm leading-relaxed text-text-muted">
            A <strong className="text-text-main">Egrégora Lotus</strong> valoriza a sua privacidade e está comprometida em proteger os seus dados pessoais, em conformidade com a <strong className="text-text-main">Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018)</strong>. Esta política explica de forma clara quais dados coletamos, como usamos, com quem compartilhamos e quais são os seus direitos.
          </p>

          {/* 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Database className="w-5 h-5 text-gold-amber" />
              1. Quais dados coletamos
            </h2>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li><strong className="text-text-main">Dados de cadastro:</strong> nome, e-mail, telefone (quando informado).</li>
              <li><strong className="text-text-main">Dados de uso:</strong> registros de check-in, diários, intenções, meditações, interações com o Oráculo Quântico, respostas aos exercícios e progresso na plataforma.</li>
              <li><strong className="text-text-main">Dados técnicos:</strong> tipo de dispositivo, sistema operacional, navegador, endereço IP, horários de acesso.</li>
              <li><strong className="text-text-main">Dados de pagamento:</strong> processados exclusivamente pela plataforma <strong>Eduzz</strong>. A Egrégora Lotus não armazena dados de cartão de crédito ou dados bancários.</li>
            </ul>
          </section>

          {/* 2 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Eye className="w-5 h-5 text-gold-amber" />
              2. Para que usamos os seus dados
            </h2>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li>Permitir o acesso à plataforma e gerenciar a sua conta.</li>
              <li>Personalizar a sua jornada de reprogramação neuro-vibracional.</li>
              <li>Gerar relatórios de acompanhamento (coerência, progresso, históricos).</li>
              <li>Enviar comunicações importantes sobre o seu acesso, aulas e avisos.</li>
              <li>Melhorar o funcionamento da plataforma e identificar problemas técnicos.</li>
              <li>Analisar de forma agregada o comportamento de uso (sem identificar você individualmente).</li>
            </ul>
          </section>

          {/* 3 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Users className="w-5 h-5 text-gold-amber" />
              3. Com quem compartilhamos
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              A Egrégora Lotus <strong className="text-text-main">não vende, aluga ou compartilha</strong> seus dados com terceiros para fins comerciais. Utilizamos prestadores de serviço essenciais para o funcionamento da plataforma:
            </p>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li><strong className="text-text-main">Google Firebase</strong> — armazenamento seguro de dados e autenticação.</li>
              <li><strong className="text-text-main">Cloudinary</strong> — hospedagem de imagens e capas.</li>
              <li><strong className="text-text-main">Resend</strong> — envio de e-mails transacionais.</li>
              <li><strong className="text-text-main">Eduzz</strong> — processamento de pagamentos.</li>
              <li><strong className="text-text-main">Render</strong> — hospedagem da aplicação.</li>
              <li><strong className="text-text-main">Google Analytics e Microsoft Clarity</strong> — análise agregada de uso (dados anônimos).</li>
            </ul>
          </section>

          {/* 4 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Lock className="w-5 h-5 text-gold-amber" />
              4. Segurança dos dados
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Todos os dados são transmitidos por conexão criptografada (HTTPS) e armazenados com autenticação segura. O acesso aos dados é restrito à equipe autorizada da Egrégora Lotus e aos administradores master. Seus diários, intenções e reflexões são tratados com absoluta confidencialidade.
            </p>
          </section>

          {/* 5 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Shield className="w-5 h-5 text-gold-amber" />
              5. Seus direitos (LGPD)
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Você tem o direito de:
            </p>
            <ul className="list-disc list-inside text-sm text-text-muted space-y-2 pl-2">
              <li>Confirmar a existência de tratamento dos seus dados.</li>
              <li>Acessar os dados que temos sobre você.</li>
              <li>Corrigir dados incompletos, inexatos ou desatualizados.</li>
              <li>Solicitar a exclusão dos seus dados pessoais.</li>
              <li>Revogar o consentimento a qualquer momento.</li>
            </ul>
            <p className="text-sm text-text-muted leading-relaxed">
              Para exercer qualquer um destes direitos, entre em contato pelo e-mail:
              <strong className="text-gold-amber"> suporte@lotus.nataliahalabi.com.br</strong>.
            </p>
          </section>

          {/* 6 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Mail className="w-5 h-5 text-gold-amber" />
              6. Retenção e exclusão
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Seus dados são mantidos enquanto a sua conta estiver ativa ou pelo tempo necessário para cumprir obrigações legais. Ao solicitar a exclusão da conta, todos os seus dados pessoais, diários e registros serão permanentemente removidos em até 30 dias.
            </p>
          </section>

          {/* 7 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main flex items-center gap-2">
              <Mail className="w-5 h-5 text-gold-amber" />
              7. Contato e Encarregado de Dados (DPO)
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Em caso de dúvidas, solicitações ou reclamações sobre privacidade, entre em contato:
            </p>
            <div className="bg-quantum-bg border border-quantum-border rounded-2xl p-4 text-sm space-y-2">
              <p><strong className="text-text-main">E-mail:</strong> suporte@lotus.nataliahalabi.com.br</p>
              <p><strong className="text-text-main">Responsável:</strong> Natalia Halabi</p>
            </div>
          </section>

          {/* 8 */}
          <section className="space-y-3">
            <h2 className="text-lg font-display font-bold text-text-main">
              8. Alterações nesta política
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              Esta política pode ser atualizada periodicamente. A data da última atualização será sempre informada no topo desta página. Ao continuar usando a plataforma após uma atualização, você concorda com a nova versão.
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
