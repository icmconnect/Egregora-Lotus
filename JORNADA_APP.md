# 🔮 Egrégora Lotus — Documento Único Oficial

> **Versão:** 3.0
> **Última atualização:** 2026-09-10
> **Fonte única de verdade.** Este documento substitui `JORNADA_APP.md` e `MANUAL.md`. Toda alteração no app DEVE ser refletida aqui antes de qualquer commit relevante.

---

## 📖 1. Visão Geral

A **Egrégora Lotus** é um ambiente fechado de reprogramação neuro-vibracional projetado sob os princípios de alinhamento entre **Pensamento (P), Sentimento (S) e Comportamento (C)**. O ecossistema acelera a transição de frequência da *Persona A* (padrões limitantes) para a *Persona B* (Eu idealizado e integrado), através de:

- Coerência quântica medida por check-ins diários.
- Ferramentas de IA que operam como guias metacognitivos e mapeadores de identidade.
- Práticas biológicas de regulação vagal e frequências Solfeggio/Binaurais.
- Gamificação (níveis, XP, missões) e persistência de evolução em Firestore.

---

## 🛠 2. Stack Técnica

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + TypeScript + Tailwind CSS v4 |
| Animações | Motion (`motion/react`) |
| Ícones | Lucide React |
| Gráficos | Recharts |
| Markdown | React-Markdown |
| Backend | Node.js + Express + ESBuild (`dist/server.cjs`) |
| IA | Google GenAI SDK (`@google/genai`) — modelo `gemini-3.6-flash` |
| Streaming | Server-Sent Events (`text/event-stream`) |
| Auth | Firebase Auth (Email/Senha, Google, Visitante Anônimo) |
| Banco | Firebase Firestore |
| PWA | Service Worker (`public/sw.js`) + Manifest |
| Estado Global | `AppContext.tsx` + `MissionsContext.tsx` |

**Projeto Firebase ativo:** `ai-studio-campoqunticoiden-41ff5a82-0e1b-4f3d-a537-391097a7c3e8`

---

## 🗂 3. Estrutura de Pastas

```
/
├── server.ts                    Backend Express (Auth + Gemini + SSE)
├── package.json / tsconfig.json
├── firestore.rules              Regras de segurança do Firestore
├── .env.example                 Variáveis de ambiente (sem segredos)
├── index.html                   Entrypoint HTML
├── metadata.json
├── AGENTS.md                    [contexto para IAs]
├── ÉGRÉGORA_LOTUS.md            ESTE DOCUMENTO (fonte da verdade)
├── public/
│   ├── manifest.json            PWA manifest
│   └── sw.js                    Service Worker
└── src/
    ├── App.tsx                  Rotas React Router v7
    ├── main.tsx                 Bootstrap
    ├── index.css                Tailwind + estilos globais
    ├── types.ts                 Tipos centrais (Persona, CheckIn, TimelineEvent, AppState)
    ├── context/
    │   ├── AppContext.tsx       Estado global + sync Firestore + RBAC + impersonação
    │   └── MissionsContext.tsx  Missões diárias + XP
    ├── hooks/
    │   └── useChatStream.ts     Hook SSE unificado (Oráculo, Metacognição, Identidade)
    ├── lib/
    │   ├── firebase.ts          Init Firebase (Auth + Firestore)
    │   ├── gemini.ts            [legado] Análise síncrona de check-in
    │   ├── notifications.ts     Agendador de Push + Teste do Eco
    │   ├── quantumDecay.ts      Cálculo de declínio por inatividade
    │   ├── sanitize.ts          Sanitização de input para LLM (anti prompt-injection)
    │   └── utils.ts             Helpers (cn)
    ├── pages/
    │   ├── LandingPage.tsx      Rota /
    │   ├── Login.tsx            Rota /login
    │   ├── Dashboard.tsx        Rota /app (Painel principal)
    │   ├── Module1.tsx          Rota /app/modulo-1
    │   ├── Module2.tsx          Rota /app/modulo-2
    │   ├── Module3.tsx          Rota /app/modulo-3
    │   ├── Meditation.tsx       Rota /app/meditacao
    │   ├── CheckIn.tsx          Rota /app/checkin
    │   ├── Timeline.tsx         Rota /app/timeline
    │   ├── History.tsx          Rota /app/historico
    │   ├── EchoTestPage.tsx     Rota /app/teste-eco
    │   ├── Admin.tsx            Rota /app/admin
    │   ├── Oracle.tsx           Rota /app/oracle       [FERRAMENTA IA 1]
    │   ├── Metacognition.tsx    Rota /app/metacognicao [FERRAMENTA IA 2 — NOVA]
    │   ├── Identity.tsx         Rota /app/identity     [FERRAMENTA IA 3 — NOVA]
    │   ├── Wisdom.tsx           [legado — sem rota]
    │   └── _legacy/             Código legado (não deletado)
    └── components/
        ├── Layout.tsx           Shell, sidebar, drawer, NAV_ITEMS
        ├── ChatBase.tsx         [NOVO] Base unificada dos chats de IA
        ├── BeliefMatrixGraph.tsx
        ├── CollectiveFieldWidget.tsx
        ├── CoverManager.tsx     Gestão de capas de vídeo (admin)
        ├── DecreeCardModal.tsx
        ├── EchoTestAlert.tsx
        ├── InactivityAlert.tsx
        ├── InstallPWA.tsx
        ├── LifeWheel.tsx        Roda da Vida (8 dimensões)
        ├── LotusLogo.tsx
        ├── MissionsPanel.tsx
        ├── NotificationBell.tsx
        ├── NotificationBroadcast.tsx
        ├── OnboardingGuide.tsx
        ├── PanicButton.tsx      Ponto Zero (4-4-4-4)
        ├── PersonaTransitionChart.tsx
        ├── QuantumFrequencyPlayer.tsx
        ├── QuantumPortalLoader.tsx
        ├── VideoModal.tsx       Player YouTube/Vimeo/Eduzz
        └── _legacy/             PortalLoader.tsx (deprecated)
```

---

## 🧭 4. Rotas Frontend

| Rota | Componente | Auth | Descrição |
|---|---|---|---|
| `/` | LandingPage | Não | Página pública |
| `/login` | Login | Não | Email/Senha, Google, Anônimo |
| `/app` | Dashboard | Sim | Painel + Coerência Global + Roda da Vida |
| `/app/modulo-1` | Module1 | Sim | Desbloqueio Biológico (unlockedModule ≥ 1) |
| `/app/modulo-2` | Module2 | Sim | Reconfiguração do Campo (unlockedModule ≥ 2) |
| `/app/modulo-3` | Module3 | Sim | Conexão e Expansão (unlockedModule ≥ 3) |
| `/app/meditacao` | Meditation | Sim | Player Solfeggio + Binaurais |
| `/app/checkin` | CheckIn | Sim | Diário P+C+S |
| `/app/timeline` | Timeline | Sim | Sincronicidades + Ressignificação |
| `/app/historico` | History | Sim | Histórico de check-ins |
| `/app/teste-eco` | EchoTestPage | Sim | Monitor do Teste do Eco |
| **`/app/oracle`** | **Oracle** | Sim | **FERRAMENTA IA 1 — Oráculo Quântico** |
| **`/app/metacognicao`** | **Metacognition** | Sim | **FERRAMENTA IA 2 — Espaço da Metacognição** |
| **`/app/identity`** | **Identity** | Sim | **FERRAMENTA IA 3 — Mapeamento de Identidade** |
| `/app/admin` | Admin | Admin Master | Painel Master + Relatórios |

**Rotas legadas mantidas sem registro** (arquivos preservados em `_legacy/`): `Wisdom.tsx`, `PortalLoader.tsx`.

---

## 🔌 5. Rotas Backend (`server.ts`)

| Rota | Método | Auth | Função |
|---|---|---|---|
| `/api/admin/upload-cover` | POST | Firebase + Admin | Upload de capas (base64) |
| `/api/gemini` | POST | Firebase | Análise síncrona de Check-in P+C+S |
| `/api/oracle` | POST | Firebase | Oráculo REST (fallback) |
| `/api/oracle/stream` | POST | Firebase | Oráculo SSE (streaming) |
| **`/api/metacognition`** | POST | Firebase | Metacognição REST (fallback) |
| **`/api/metacognition/stream`** | POST | Firebase | Metacognição SSE |
| **`/api/identity`** | POST | Firebase | Identidade REST (fallback) |
| **`/api/identity/stream`** | POST | Firebase | Identidade SSE |

**Sanitização:** todas as rotas de IA aplicam `sanitizeUserInput` em `userMessage`, `decision`, `intention` antes de injetar no prompt do Gemini.

---

## 🤖 6. As 3 Ferramentas de IA

### 6.1 Oráculo Quântico (`/app/oracle`)

- **Persona:** Investigador cirúrgico em 2 fases.
- **Fase 1:** 3 perguntas em sequência para mapear a raiz.
- **Fase 2:** Diagnóstico em 5 seções — Crença Limitante, Raiz Emocional, Ação Imediata, Comando Quântico, Teste do Eco.
- **Linguagem dinâmica:** adaptada pelo Nível de Consciência (0 a 3).
- **Persistência:** `user_data/{uid}.oracleMessages`.
- **Integração:** captura automática da seção 5 → alimenta `EchoTestAlert.tsx`.

### 6.2 Espaço da Metacognição (`/app/metacognicao`)

- **Persona:** Guia Metacognitivo.
- **Método:** 3 passos — Identificação do Filtro, Desassociação, Reenquadramento Consciente.
- **Tom:** frases curtas, uma pergunta por vez, validação em 1 frase.
- **Início:** *"Qual situação, emoção ou pensamento repetitivo você quer colocar na mesa agora para observarmos juntos?"*
- **Persistência:** `user_data/{uid}.metacognitionMessages`.
- **Ação rápida:** ancorar padrões identificados no Teste do Eco.

### 6.3 Mapeamento de Identidade (`/app/identity`)

- **Persona:** Mapeador de Identidade Frequencial (base: Dr. Joe Dispenza).
- **Roteiro:** 4 fases — Ponto de Destino, Velho Eu (Pensamentos/Emoções/Automatismos), Novo Eu (Pensamentos/Emoções/Ações), Relatório da Mudança.
- **Início:** *"Para sintonizar uma nova realidade, precisamos primeiro olhar sem filtros para a personalidade que a está criando hoje. Qual é a realidade ou objetivo específico que você deseja manifestar agora?"*
- **Persistência:** `user_data/{uid}.identityMessages` + `user_data/{uid}.identityReport`.
- **Aba integrada:** Grafo de Crenças (BeliefMatrixGraph), calibração Persona A/B, emissão do Card do Decreto.

---

## 🗺 7. Jornada das 4 Fases/Níveis de Consciência

O app calcula dinamicamente o **Nível de Consciência do Usuário (0–3)** e adapta vocabulário, UI e postura do Oráculo.

| Nível | Fase | Foco | Recursos Principais |
|---|---|---|---|
| **0** | Solo Biológico | Regulação do SNC | Check-in bioemocional, Ponto Zero (4-4-4-4), Meditações |
| **1** | Desconstrução do Observador | Metacognição | Timeline de Ressignificação, Oráculo SSE |
| **2** | Salto Quântico | Identidade & Abundância | Identity, Radar Escassez vs. Abundância |
| **3** | Nova Realidade | Estado de Fluxo | Diário de Sincronicidades, Missões customizadas |

---

## 💾 8. Modelo de Dados (Firestore)

### `users/{uid}`
- `email`, `displayName`, `phone`, `plan`, `status`, `unlockedModule` (1–4), `teamMembers`, `lastLoginAt`.

### `user_data/{uid}`
- `personaA` / `personaB`: narrativa, pensamentos, comportamentos, sentimentos.
- `checkIns[]`: avaliações P, C, S, coerência, decisões, insights.
- `timeline[]`: eventos ressignificados.
- `echoTest`: padrão de autossabotagem + histórico.
- `lifeWheel`: 8 áreas + microação semanal.
- **`oracleMessages[]`** — histórico do chat do Oráculo.
- **`metacognitionMessages[]`** — histórico do chat de Metacognição.
- **`identityMessages[]`** + **`identityReport`** — histórico e relatório final do Mapeamento.

### `notifications` / `broadcasts`
- Avisos em massa emitidos pelo Admin (sininho + push).

---

## 🔒 9. Autenticação, Permissões e Impersonação

- **Métodos:** Email/Senha, Google Popup, Anônimo.
- **Admins Master (hardcoded + Custom Claim `token.admin === true`):**
  - `gustavomacedo.consultor@gmail.com`
  - `nataliacontilo@gmail.com`
- **Impersonação:** Admin seleciona aluno em `Admin.tsx` → `setImpersonatedUser` → leituras do Firestore redirecionadas para o UID do aluno. Barra superior indica "👁️ Modo Visualização".

### Regras críticas do Firestore
- `users/{uid}` — próprio UID OU admin.
- `user_data/{uid}` — próprio UID OU admin.
- `notifications` / `broadcasts` — leitura autenticada; escrita apenas admin.
- `isAdmin()` cobre **ambos** os e-mails master.

---

## 🛡 10. Segurança

- **Sanitização de input:** `sanitize.ts` aplicado em todas as rotas de IA — remove caracteres de controle (`\x00`–`\x1F`), limita tamanho e escapa delimitadores (` ``` `, `<system>`, `[INST]`, `###`).
- **Anti prompt-injection:** defesa em profundidade no backend.
- **Variáveis de ambiente:** nenhum segredo hardcoded — `.env` gerido via `VITE_` para frontend e env padrão para o backend.
- **WhatsApp:** link controlado por `VITE_WHATSAPP_SUPPORT`. Se ausente, botão é ocultado (nunca exibe número fictício).

---

## 🎮 11. Gamificação

- **XP:** ganho em missões, contra-ataques do Teste do Eco, check-ins.
- **Níveis:** Observador Iniciante → Co-Criador Consciente → Alquimista do Campo → Mestre do Salto Quântico.
- **Missões diárias:** fixas (Meditar, Check-in, Gratidão) + aleatórias (Ressignificar, Afirmação, Ação).
- **Declínio por inatividade:** `-3%`/dia de coerência após 24h sem check-in (`quantumDecay.ts`).

---

## 🔔 12. PWA e Notificações

- **Instalação:** Android (Chrome/Edge), iOS (Safari).
- **Service Worker (`public/sw.js`):**
  - Handler `notificationclick` → foca aba ou abre `/app/oracle` (Teste do Eco).
  - Intercepta requisições `Range`/`audio`/`video` para evitar quebra no iOS.
- **Agendamento:** notificações locais nos horários `09:00`, `14:00`, `20:00`.

---

## 🚀 13. Registro de Melhorias (linha do tempo)

**v3.0 — Super App Quântico**
- Player Solfeggio/Binaurais (`QuantumFrequencyPlayer.tsx`)
- Grafo de Crenças (`BeliefMatrixGraph.tsx`)
- Campo Coletivo (`CollectiveFieldWidget.tsx`)
- Cards do Decreto (`DecreeCardModal.tsx`)
- SW handler para Teste do Eco

**v3.1 — Unificação de Identidade + Ferramentas IA**
- Nome oficial: **Egrégora Lotus** (expurgo de "Quinto Caminho")
- `ChatBase.tsx` + `useChatStream.ts` (padrão unificado de chat IA)
- `sanitize.ts` (anti prompt-injection)
- **Espaço da Metacognição** (`/app/metacognicao`)
- **Mapeamento de Identidade** (`/app/identity`) com motor Joe Dispenza
- Correção da rota `/app/oracle`
- `firestore.rules` com dois admins master + coleções `user_data`/`notifications`/`broadcasts`
- WhatsApp via variável de ambiente

**v3.2 — Módulo 2 (aulas liberadas)**
- 3 aulas iniciais substituídas no Módulo 2:
  - Aula 1 → `https://youtu.be/cHbs2rMekVM`
  - Aula 2 → `https://youtu.be/aDlq80Cj2NA`
  - Aula 3 → `https://youtu.be/OqCzGtYmL88`
- **Módulo 1 preservado sem alterações.**

---

## 📋 14. Pendências Conhecidas

| Item | Status | Nota |
|---|---|---|
| Verificação das capas do Módulo 2 | ⚠️ PENDENTE | Ver seção abaixo |
| Consolidação das pastas `JORNADA_APP`/`MANUAL` em documento único | ✅ FEITO | Este arquivo |
| Confirmação do conteúdo de `AGENTS.md` e `Informação...` | ⚠️ PENDENTE | Aguardando usuária |
| Migração de scripts `.cjs/.js` para `scripts/_legacy/` | ⚠️ PENDENTE | Não confirmado pelo Lara |

---

## 🔮 15. Roadmap

- Missões semanais dinâmicas.
- Sistema de comunidade / égrégora coletiva expandida.
- Marketplace de decretos e cards.
- Exportação em PDF do relatório mensal.
- Offline-first completo (sync Firebase + IndexedDB).
- Testes automatizados (Vitest + Playwright).

---

> *"A consistência vibracional é a chave que destrava os portais da realidade idealizada."*
