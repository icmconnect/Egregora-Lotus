# Documentação da Arquitetura e Jornada do App: Égrégora Quinto Caminho

Este documento mapeia as 4 Grandes Fases Arquetípicas do **"Mapa da Jornada: Do Colapso Humano ao Criador Consciente"**, detalhando a arquitetura técnica, as funcionalidades implementadas sem regressão e o roadmap de evolução contínua. Você pode copiar e utilizar este documento com IAs externas para análise ou expansão.

---

## 🗺️ Mapa da Jornada: Implementação Atual & Linguagem Progressiva

O aplicativo calcula dinamicamente o **Nível de Consciência do Usuário (Nível 0 a 3)** com base no histórico de check-ins e coerência média, adaptando o vocabulário, a interface e a postura do Oráculo Quântico.

### 🟢 Nível 0 / Fase 1: O Solo Biológico (Ancoragem & Regulação)
**Foco:** Regulação do Sistema Nervoso e desativação do estado de sobrevivência/estresse.
*   **Vocabulário na UI:** Biológico, focado em alívio de estresse, foco, segurança corporal e clareza mental.
*   **Recursos Implementados:**
    *   **Check-in Bioemocional (`CheckIn.tsx`):** Questionário P+C+S adaptado para fisiologia, agitação mental e desativação do cortisol.
    *   **Botão Ponto Zero / SOS (`PanicButton.tsx` / `Meditation.tsx`):** Acesso global imediato com 1 toque para exercício de respiração vagal 4-4-4-4 (Box Breathing) em caso de crise ou agitação.
    *   **Práticas Nucleares (`Meditation.tsx`):** Player de frequências Solfeggio/Binaurais e táticas de regulação fisiológica.

### 🔵 Nível 1 / Fase 2: A Desconstrução do Observador (Metacognição)
**Foco:** Desprogramar viés preditivo e quebrar circuitos neurais automatizados.
*   **Vocabulário na UI:** Neurociência prática, caminhos neurais, viés preditivo, interrupção de padrão e observador consciente.
*   **Recursos Implementados:**
    *   **Linha do Tempo de Ressignificação (`Timeline.tsx`):** Mapeamento de traumas/eventos passados com reframing metacognitivo.
    *   **Check-in de Quebra de Padrões (`CheckIn.tsx`):** Avalia micro-ações de contradição e percepção de scripts automáticos.
    *   **Oráculo Quântico com SSE Streaming (`Oracle.tsx` & `/api/oracle/stream`):** Investigação cirúrgica em 2 Fases (Perguntas em Sequência ➔ Diagnóstico e Recodificação em 5 Seções).

### 🟡 Nível 2 / Fase 3: O Salto Quântico (Identidade & Abundância)
**Foco:** Frequência, ação habitual e colapso da função de onda.
*   **Vocabulário na UI:** Física quântica aplicada, assinatura eletromagnética, matriz de abundância, vetor P+C+S e sintropia.
*   **Recursos Implementados:**
    *   **Espelho das Matrizes (`Identity.tsx`):** Mapeamento e contraste entre a Persona A (Escassez/Entropia) e Persona B (Abundância/Sintropia).
    *   **Radar Escassez vs. Abundância (`Dashboard.tsx`):** Gráficos comparativos em tempo real do nível de coerência.

### 🟣 Nível 3 / Fase 4: A Nova Realidade (Estado de Fluxo & Mestre)
**Foco:** Sustentação da realidade e sintonia fina no campo unificado.
*   **Vocabulário na UI:** Campo unificado, estado de observador, sustentação de frequência e matriz cristalina.
*   **Recursos Implementados:**
    *   **Diário de Sincronicidades (`Wisdom.tsx`):** Registro de coincidências significativas e evidências do salto de realidade.
    *   **Missões Diárias de Sustentação (`MissionsContext.tsx`):** Missões customizadas atreladas à nova identidade.

---

## ⚡ Arquitetura Técnica & Integração SSE Streaming

### 1. Motor do Oráculo Quântico (Streaming SSE + Fallback REST)
*   **Rota SSE (`/api/oracle/stream` em `server.ts`):** 
    *   Utiliza o SDK `@google/genai` com o modelo `gemini-3.6-flash`.
    *   Retorna chunks via Server-Sent Events (`text/event-stream`) permitindo latência inicial de resposta menor que 300ms.
    *   Injeta dinamicamente as diretrizes de linguagem do **Nível de Consciência (0, 1, 2 ou 3)** no prompt do sistema.
    *   Processa a conversa em 2 Fases estritas: 
        *   **Fase 1:** Investigação ativa através de 3 perguntas cirúrgicas em sequência.
        *   **Fase 2:** Diagnóstico provável em 5 seções estruturadas (Crença Limitante, Raiz Emocional, Ação Imediata, Comando Quântico e Teste do Eco).
*   **Frontend do Oráculo (`src/pages/Oracle.tsx`):**
    *   Lê a stream SSE via `ReadableStream` e renderiza Markdown em tempo real à medida que as palavras são geradas.
    *   Possui fallback automático para a rota REST (`/api/oracle`) em caso de instabilidade de rede.

### 2. Persistência de Dados & Firebase
*   **Projeto Firebase Ativo:** `ai-studio-campoqunticoiden-41ff5a82-0e1b-4f3d-a537-391097a7c3e8`.
*   **Coleção `users`:** Dados cadastrais, permissões de plano, lista de auxiliares/equipe, e métricas consolidadas (coerência média, total de check-ins).
*   **Coleção `user_data`:** Estado do aplicativo completo serializado por UID (Check-ins, Persona A/B, Linha do tempo).
*   **Suporte a Impersonação / Administração Master:** O Admin Master (`gustavomacedo.consultor@gmail.com`) pode selecionar qualquer usuário para visualizar e diagnosticar sua jornada em tempo real sem alterar os dados mestres.

---

## 💻 Resumo das Tecnologias e Módulos

*   **Frontend:** React 18, Vite, Tailwind CSS, Motion (`motion/react`), Lucide React, Recharts (Gráficos), React-Markdown.
*   **Backend & Servidor:** Node.js, Express, ESBuild para bundling de produção CommonJS (`dist/server.cjs`), Google GenAI SDK (`@google/genai`).
*   **Autenticação:** Firebase Auth (Email/Senha, Google, Visitante Anônimo).
*   **Gerenciamento de Estado:** `AppContext.tsx` (Estado global + cálculo de nível + sincronização Firestore), `MissionsContext.tsx` (Missões diárias).

---

## 📋 Registro de Melhorias Recentes (Estratégia Aditiva sem Regressão)

1. **Linguagem Progressiva no Onboarding e Check-in:**
   - Implementado cálculo dinâmico do `userLevel` (0 a 3) com base na coerência média e histórico.
   - Textos, perguntas e botões do `CheckIn.tsx` adaptados para a fase do usuário.
2. **Streaming em Tempo Real no Oráculo Quântico:**
   - Criada a rota `/api/oracle/stream` com Server-Sent Events (SSE).
   - O `Oracle.tsx` exibe as respostas do modelo em tempo real token por token.
3. **Restauração e Aprimoramento do Botão de Pânico (SOS Ponto Zero):**
   - Disponível no topo do aplicativo e integrado ao Nível 0 do Check-in para acesso em 1 clique.
4. **Centralização e Refatoração do Oráculo:**
   - Oráculo isolado no módulo dedicado `/oraculo`, limpando redundâncias na aba de Sabedoria.
5. **Gestão de Equipe e Planos:**
   - Painel de membros e limites por plano (`Plano Básico`, `Intermediário`, `Avançado`) integrados com validação no Firestore.
6. **Sistema de Notificações Push & Alertas Visuais do "Teste do Eco":**
   - Extração e captura automática do diagnóstico da Seção 5 (*O Teste do Eco*) gerada pelo Oráculo Quântico (`Oracle.tsx`).
   - Módulo de Notificações Push no Navegador (`src/lib/notifications.ts`) com verificação e agendamento estratégico (`09:00`, `14:00`, `20:00`).
   - Componente de Alerta Visual Interativo (`EchoTestAlert.tsx`) integrado ao Painel Principal (`Dashboard.tsx`), permitindo registrar o contra-ataque consciente (`+XP`), observar a resistência ou testar os disparos de notificação Web Push.
   - Sincronização e persistência no Firestore (`user_data/{uid}`).
7. **Atribuição de Admin Master Duplo e Guias Explicativos na Linha do Tempo:**
   - Adicionado o email `nataliacontilo@gmail.com` como Administradora Master com imunidade total e plenas funções idênticas ao master primário.
   - Adicionados guias explicativos visuais com exemplos práticos nas abas "Sincronicidades" e "Reescrever o Passado" na Linha do Tempo (`Timeline.tsx`).
8. **Relatório Mensal do Aluno e Análise de Transição Frequencial no Painel ADM:**
   - Adicionado o botão **Relatório** no Painel Administrativo (`Admin.tsx`) que gera um raio-x em tempo real do aluno.
   - Apresenta estatísticas de Coerência Quântica, Check-ins do mês, Diagnóstico de Crenças Limitantes (Teste do Eco), Transição Persona A ➔ Persona B e Eventos da Linha do Tempo.
   - Inclui botão de "Copiar Resumo" formatado para facilitadores enviarem feedbacks diretamente ao aluno no WhatsApp.
9. **Lógica de Inatividade, Declínio do Salto Quântico, Push Notifications e Gráfico Temporal (`PersonaTransitionChart.tsx`):**
   - **Declínio Gradual de Coerência:** Regra matemática no aplicativo (`src/lib/quantumDecay.ts`) que reduz proporcionalmente a coerência e a porcentagem do salto quântico do aluno a cada dia de inatividade (ex: -3% ao dia após 24h sem check-in).
   - **Alertas do Adimo & Push Notifications:** Disparo de notificação Web Push e banner de aviso no Dashboard do aluno (`InactivityAlert.tsx`), alertando com gentileza e clareza que a ausência de registros está provocando a retração da sua frequência e da Persona B.
   - **Mapeamento Visual no Painel Admin:** No Painel `/app/admin`, usuários inativos são sinalizados com uma badge em destaque (`⚠️ Inativo há Xd (-Y%)`). O Relatório do Aluno apresenta a seção de inatividade e botão de "Copiar Lembrete no WhatsApp".
   - **Gráfico Temporal de Transição de Persona:** Componente interativo com Recharts (`PersonaTransitionChart.tsx`) integrado ao Painel Principal e ao Relatório de Aluno no Admin, visualizando a trajetória rumo a 100% da Persona B com limites de apego (Persona A: 0-35%), transição (35-70%) e ancoragem (70-100%).
10. **Super App Quântico - Frequências, Matriz de Crenças, Égrégora Coletiva & Cards de Decreto:**
   - **Player de Frequências Solfeggio & Binaurais (`QuantumFrequencyPlayer.tsx`):** Gerador nativo com Web Audio API para tons de 174Hz a 963Hz e pulsos binaurais por canal de áudio estéreo.
   - **Grafo de Nós da Matriz de Crenças (`BeliefMatrixGraph.tsx`):** Grafo dinâmico em SVG/Canvas visualizando a transmutação das crenças da Persona A para decretos da Persona B.
   - **Widget do Campo Coletivo (`CollectiveFieldWidget.tsx`):** Monitor de presença global em tempo real via Firestore e modal de meditação sincronizada em égrégora.
   - **Gerador de Cards do Decreto (`DecreeCardModal.tsx`):** Gerador de imagens via HTML Canvas API para exportar decretos em formato PNG e compartilhar via Web Share API.
   - **Service Worker PWA para Notificações do Teste do Eco (`sw.js`):** Handler de cliques em notificações para focar a janela ativa do PWA e redirecionar direto para a recodificação.

