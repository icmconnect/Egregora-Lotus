# AGENTS.md - Regras e Documentação do Projeto Égrégora Quinto Caminho

## 📌 Visão Geral do Aplicativo
O aplicativo **Égrégora Quinto Caminho** é uma plataforma quântica de transformação pessoal, dividida em 4 fases arquetípicas da jornada de consciência.

## 👑 Regras de Acesso e Administração Master
- **Administradores Master:**
  - `gustavomacedo.consultor@gmail.com`
  - `nataliacontilo@gmail.com`
- Possuem imunidade total de bloqueio e acesso ilimitado ao Painel `/app/admin` com privilégios de impersonação, edição de plano e visualização do **Relatório Mensal de Acompanhamento Quântico** do aluno.

## 📊 Relatório e Análise do Aluno (`Admin.tsx`)
- Botão **"Relatório"** na tabela do Painel Admin que gera um apanhado consolidado do mês do aluno:
  1. Média de Coerência Quântica & Total de Check-ins (com ajuste automático de declínio por inatividade).
  2. Alerta de Inatividade do Adimo (exibe dias inativos e % de perda no Salto Quântico + botão de Copiar Lembrete no WhatsApp).
  3. Gráfico Temporal de Transição de Persona (Persona A ➔ Persona B) com zonas limiares de coerência (0-35%, 35-70%, 70-100%).
  4. Diagnóstico Provável da Crença Limitante (Teste do Eco / Autossabotagem) e Comando de Contra-Ataque.
  5. Mapeamento da Transição Frequencial (Persona A vs Persona B).
  6. Contagem de Sincronicidades e Eventos Ressignificados na Linha do Tempo.
  7. Botão "Copiar Resumo" em formato estruturado para envio ao aluno por WhatsApp ou E-mail.

## ⚡ Lógica de Inatividade e Declínio de Salto Quântico
- Quando o aluno fica 2 ou mais dias sem acessar ou fazer check-in diário:
  1. É aplicado um declínio gradual na coerência quântica e no progresso do salto (ex: 3% por dia inativo após 24h, até 50% máx).
  2. Um banner de **Alerta de Declínio Frequencial** surge no Painel do Aluno (`Dashboard.tsx`) notificando a retração do campo.
  3. É disparada uma **Notificação Push** educada e impactante alertando o aluno que a ausência de registros está desacelerando o seu salto e que ele deve reancorar a Persona B hoje.
  4. No Painel Administrativo (`Admin.tsx`), a badge de inatividade em destaque alerta os administradores/facilitadores.

## 🔮 Funcionalidades da Linha do Tempo Quântica (`Timeline.tsx`)
1. **Aba Sincronicidades:** Mapeamento de coincidências significativas e sinais de alinhamento com o campo quântico.
2. **Aba Reescrever o Passado (Ressignificação Quântica):** Processo de alteração do significado de um evento do passado, convertendo significados limitantes (Persona A) em significados de expansão (Persona B).

## 📄 Regras de Edição
- Não alterar nem remover funções existentes.
- Manter o suporte a administradores masters sincronizado no Firestore e no código frontend.
- Atualizar a documentação do projeto sempre que novas regras ou melhorias estruturais forem adicionadas.

## 📚 Central de Recursos e Manual do Aluno
- **Central de Recursos (`Layout.tsx`)**: Modal flutuante que concentra os links para o Manual do Aluno, a instalação PWA do Aplicativo Oficial e os links externos do Plano Matriz (Apresentação). A navegação ocorre por meio do menu compacto inferior e ícones no Layout principal.
- **Manual do Aluno Interno (In-App)**: O manual foi convertido em uma visualização imersiva nativa (sem redirecionamentos ou abertura em novas abas), garantindo total retenção do aluno no ambiente seguro. O manual possui leitura lateral de tópicos e navegação "Anterior/Próxima", sendo 100% responsivo para Mobile e Desktop.
- **Downloads Externos**: O manual também está disponível no diretório `/public` em dois formatos: `manual-do-aluno.md` e HTML estático, podendo ser baixados diretamente do modal sem que o aplicativo trave ou descarregue.
