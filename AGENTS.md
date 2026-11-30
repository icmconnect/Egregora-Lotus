# AGENTS.md - Regras e Documentação do Projeto Egrégora Lotus

## 📌 Visão Geral do Aplicativo & Stack Tecnológico
O aplicativo **Egrégora Lotus** é uma plataforma quântica de reprogramação neuro-vibracional e transformação pessoal, dividida em 4 fases arquetípicas da jornada de consciência e acompanhada de ferramentas interativas, diários, meditações e mentoria digital.

- **Frontend:** React 19 + TypeScript + Vite 6 + Tailwind CSS v4 (`src/index.css` com tema Dark/Light Alquímico e animações quânticas).
- **Roteamento:** React Router DOM v7 (`src/App.tsx`).
- **Backend / BFF:** Express (`server.ts`, buildado via `esbuild` para `dist/server.cjs`) responsável por webhooks da Eduzz, proxy seguro para IA (Gemini), e-mails transacionais (Resend) e upload de mídia (Cloudinary).
- **Banco de Dados & Autenticação:** Firebase Auth + Cloud Firestore (`ai-studio-egregoralotuside-53303b3a-588b-433f-a145-d752a75ccf58`) com regras em `firestore.rules` e schema em `firebase-blueprint.json`.
- **IA & Gráficos:** Google GenAI (`@google/genai`), Recharts (`recharts`), Framer Motion (`motion/react`), Lucide Icons (`lucide-react`).
- **PWA & Analytics:** `vite-plugin-pwa`, Google Analytics 4 (`G-0X5ES4SNKT`), Microsoft Clarity (`ytgwgrcluo`).

---

## 🗂️ Estrutura Completa de Pastas e Subpastas

```text
egregora-lotus/
├── AGENTS.md                           # Regras, arquitetura, funções e histórico consolidado do projeto
├── Dockerfile                          # Imagem Docker para deploy (Cloud Run)
├── Egrégora_Lotus.md / ÉGRÉGORA_LOTUS.md / Informações Quânticas.md / JORNADA_APP.md / MANUAL.md  # Documentos base de conteúdo e jornada
├── firebase-applet-config.json         # Configuração pública do projeto Firebase
├── firebase-blueprint.json             # Blueprint de coleções e esquemas do Firestore
├── firestore.rules                     # Regras de segurança e RBAC do Firestore
├── storage.rules                       # Regras de segurança do Firebase Storage
├── index.html                          # HTML raiz com SEO, canonical, JSON-LD (Course & Person), GA4 e Clarity
├── metadata.json                       # Metadados do applet
├── package.json                        # Scripts (dev, build, start, lint) e dependências
├── server.ts                           # Servidor Express (API Gemini, Webhook Eduzz, Upload Cloudinary, Resend)
├── tsconfig.json / vite.config.ts      # Configurações de TypeScript e Vite + PWA
├── assets/                             # Recursos internos do ambiente (.aistudio)
├── docs/                               # Documentação técnica e auditorias
│   ├── README.md
│   ├── DEPLOY_CLOUD_RUN.md
│   ├── auth-and-roles.md
│   ├── change-log.md
│   ├── components-map.md
│   ├── data-model.md
│   ├── feature-inventory.md
│   ├── security-audit-readonly.md
│   ├── security-baseline.md
│   ├── security-remediation-2026-09-03.md
│   └── system-overview.md
├── public/                             # Arquivos estáticos públicos e PWA
│   ├── capa-video.jpg                  # Imagem principal de capa / OpenGraph
│   ├── google8a0aafe3a5ba5ae5.html     # Verificação Google Search Console
│   ├── icon.svg                        # Ícone vetorial do app
│   ├── llms.txt                        # Contexto estruturado para mecanismos de IA
│   ├── manifest.json                   # Manifesto PWA
│   ├── manual-do-aluno.html            # Manual do aluno em HTML estático (download)
│   ├── manual-do-aluno.md              # Manual do aluno em Markdown (download)
│   ├── project-export.txt              # Snapshot/export textual de referência
│   ├── robots.txt                      # Diretivas para rastreadores
│   └── sitemap.xml                     # Mapa de URLs públicas
├── scripts/                            # Scripts utilitários e de migração
│   ├── migrate-subscriptions.ts        # Migração de assinaturas no Firestore
│   └── _legacy/                        # Scripts antigos de refatoração visual e exportação
└── src/                                # Código-fonte principal da aplicação React
    ├── App.tsx                         # Definição de rotas públicas e protegidas (/app/*)
    ├── index.css                       # Tema global (tokens CSS, Tailwind v4, animações)
    ├── main.tsx                        # Ponto de entrada ReactDOM
    ├── types.ts                        # Interfaces e tipos TypeScript globais
    ├── context/                        # Gerenciamento de estado global
    │   ├── AppContext.tsx              # Auth, perfil do aluno, plano, impersonação, estado quântico
    │   └── MissionsContext.tsx         # Sistema de missões e progresso gamificado
    ├── hooks/                          # Custom Hooks
    │   ├── useChatStream.ts            # Streaming SSE para respostas de IA (Oráculo/Metacognição/Identidade)
    │   └── useGuestTimer.ts            # Controle de tempo para visitantes/degustação
    ├── lib/                            # Bibliotecas, clientes de API e utilitários
    │   ├── cloudinary.ts               # Helpers Cloudinary
    │   ├── fetchWithRetry.ts           # Requisições HTTP com retentativas
    │   ├── firebase.ts                 # Inicialização do Firebase Client SDK
    │   ├── firebaseAdmin.ts            # Utilitários Firebase Admin
    │   ├── gemini.ts                   # Cliente de chamadas ao backend Gemini
    │   ├── notifications.ts            # Sistema de avisos e notificações in-app
    │   ├── quantumDecay.ts             # Cálculo de inatividade e declínio de coerência quântica
    │   ├── sanitize.ts                 # Sanitização de entradas de texto
    │   ├── spotify.ts                  # Dados/integração de faixas de meditação no Spotify
    │   ├── theme.ts                    # Alternância e persistência de tema Dark/Light (lotus-theme-v2)
    │   ├── uploadImage.ts              # Upload de imagens via API
    │   ├── utils.ts                    # Funções auxiliares gerais (clsx/tailwind-merge)
    │   └── videoCovers.ts              # Gestão de capas dos vídeos e meditações
    ├── components/                     # Componentes reutilizáveis de UI
    │   ├── AudioPlayer.tsx             # Player de áudio para meditações/frequências
    │   ├── BackButton.tsx              # Botão padrão de retorno
    │   ├── BeliefMatrixGraph.tsx       # Gráfico da matriz de crenças
    │   ├── ChatBase.tsx                # Base de chat com streaming para ferramentas de IA
    │   ├── CollectiveFieldWidget.tsx   # Widget do campo coletivo
    │   ├── CoverManager.tsx            # Gerenciador admin de capas dos módulos/aulas
    │   ├── DecreeCardModal.tsx         # Modal de decreto quântico
    │   ├── EchoTestAlert.tsx           # Alerta do Teste do Eco (autossabotagem)
    │   ├── GuestUpsellModal.tsx        # Modal de conversão para visitantes
    │   ├── InactivityAlert.tsx         # Banner de alerta de declínio por inatividade
    │   ├── InstallPWA.tsx              # Banner e guia passo a passo de instalação PWA (iOS/Android)
    │   ├── JourneyFunnel.tsx           # Funil visual das 4 fases da jornada
    │   ├── Layout.tsx                  # Shell principal do portal (/app), menu, Central de Recursos e Manual
    │   ├── LifeWheel.tsx               # Ferramenta Roda da Vida
    │   ├── LotusLogo.tsx               # Logotipo oficial Egrégora Lotus
    │   ├── MeditationCoverManager.tsx  # Gerenciador admin de capas de meditação
    │   ├── MeditationsSection.tsx      # Seção de meditações em vídeo/áudio
    │   ├── MissionsPanel.tsx           # Painel de missões diárias/da jornada
    │   ├── NotificationBell.tsx        # Sino de notificações do aluno
    │   ├── NotificationBroadcast.tsx   # Disparo admin de notificações push/in-app
    │   ├── OnboardingGuide.tsx         # Guia inicial de boas-vindas do aluno
    │   ├── PanicButton.tsx             # Botão Ponto Zero (SOS) para regulação do sistema nervoso
    │   ├── PersonaTransitionChart.tsx  # Gráfico temporal de transição Persona A ➔ Persona B
    │   ├── PremiumIcon.tsx             # Ícones estilizados do tema
    │   ├── QuantumOrb.tsx              # Orbe visual interativo
    │   ├── QuantumPortalLoader.tsx     # Tela de carregamento temática
    │   ├── QuantumVideoPlayer.tsx      # Player de vídeo das aulas
    │   ├── RequireAuth.tsx             # Guarda de rota autenticada + bloqueio por assinatura
    │   ├── SpotifyMeditationModal.tsx  # Modal de meditação Spotify
    │   ├── SpotifyMeditationsSection.tsx # Seção de playlists/áudios Spotify
    │   ├── ThemeToggle.tsx             # Botão Dark/Light mode
    │   ├── VideoModal.tsx              # Modal de reprodução de vídeo
    │   └── _legacy/                    # Componentes legados mantidos como referência
    └── pages/                          # Páginas da aplicação
        ├── LandingPage.tsx             # Página de vendas pública (Plano Matriz)
        ├── Login.tsx                   # Autenticação (e-mail/senha, cadastro e Google)
        ├── ResetPassword.tsx           # Redefinição de senha
        ├── PoliticaPrivacidade.tsx     # Política de Privacidade (LGPD)
        ├── TermosServico.tsx           # Termos de Serviço (garantia de 7 dias, saúde, uso)
        ├── BlockedAccess.tsx           # Tela de acesso bloqueado/expirado com renovação Eduzz
        ├── Dashboard.tsx               # Painel principal do aluno (coerência, salto, alertas, Roda da Vida)
        ├── ModulesHub.tsx              # Hub central dos módulos gravados
        ├── Module1.tsx                 # Módulo 1 — Desbloqueio Biológico
        ├── Module2.tsx                 # Módulo 2 — Reconfiguração do Campo
        ├── Module3.tsx                 # Módulo 3 — Conexão e Expansão
        ├── Meditation.tsx              # Módulo 4 / Espaço de Meditações Quânticas
        ├── Oracle.tsx                  # Oráculo Quântico (diagnóstico e mentoria por IA)
        ├── Metacognition.tsx           # Espaço da Metacognição (neurociência prática por IA)
        ├── Identity.tsx                # Mapeamento de Identidade (Persona A ➔ Persona B, desbloqueado no nível 3)
        ├── CheckIn.tsx                 # Check-in diário P+C+S
        ├── History.tsx                 # Histórico de check-ins e evoluções
        ├── Timeline.tsx                # Linha do Tempo Quântica (Sincronicidades + Reescrever o Passado)
        ├── EchoTestPage.tsx            # Teste do Eco (identificação de crenças limitantes)
        ├── Wisdom.tsx                  # Sabedoria / biblioteca complementar
        ├── Admin.tsx                   # Painel Administrativo Master (alunos, planos, relatórios, capas, avisos)
        ├── AdminDados.tsx              # Central de Comando & Estratégia (BI, retenção, aquisição, sugestões táticas)
        └── _legacy/                    # Páginas legadas (IdentityLegacy.tsx)
```

---

## 🧭 Mapa de Rotas (`src/App.tsx`)

### Rotas Públicas
- `/` — `LandingPage` (página principal de apresentação e vendas; `/landing` redireciona para `/`)
- `/login` — `Login`
- `/reset-password` — `ResetPassword`
- `/politica-privacidade` e `/privacidade` — `PoliticaPrivacidade`
- `/termos-servico` e `/servicos` — `TermosServico`

### Rotas Protegidas (`/app/*`, exigem `<RequireAuth>`)
- `/app` — `Dashboard` (painel do aluno)
- `/app/modulos` — `ModulesHub`
- `/app/modulo-1` — `Module1` (`ModuleRoute` nível 1)
- `/app/modulo-2` — `Module2` (`ModuleRoute` nível 2)
- `/app/modulo-3` — `Module3` (`ModuleRoute` nível 3)
- `/app/oracle` (e alias `/app/oraculo`) — `Oracle`
- `/app/metacognicao` — `Metacognition`
- `/app/identity` (e alias `/app/identidade`) — `Identity` (`IdentityRoute` exige nível >= 3)
- `/app/checkin` — `CheckIn`
- `/app/historico` — `History`
- `/app/timeline` — `Timeline`
- `/app/meditacao` — `Meditation`
- `/app/teste-eco` — `EchoTestPage`
- `/app/admin` — `Admin` (restrito a administradores)
- `/app/admin-dados` — `AdminDados` (restrito a Masters)
- `*` — Redireciona para `/`

---

## 🛍️ Landing Page, Oferta & SEO (`LandingPage.tsx`, `index.html`, `TermosServico.tsx`)
- **Oferta Atual (Plano Matriz):** Acesso completo por **12 meses** pelo valor de **R$ 1.197,00 à vista** (ou em até 12x no cartão no checkout — sem exibição de valor parcelado fixo com juros no site e sem referências promocionais de Black November).
- **Garantia:** **7 dias corridos** após a compra (unificado em `LandingPage.tsx` e `TermosServico.tsx`).
- **Checkout Eduzz:** `https://sun.eduzz.com/39ZRQKKOWE` acionado por `handleBuyClick()` nos CTAs principais e na barra fixa inferior.
- **Barra Fixa Flutuante (Sticky Bottom Bar):** Exibida no rodapé em formato de pílula flutuante (`rounded-full`, fundo escuro translúcido com `backdrop-blur-xl` e borda dourada sutil), com rótulo `"ACESSO COMPLETO"` + `"R$ 1.197,00 à vista"` à esquerda e botão `"Garantir Vaga"` com degradê laranja/dourado e ícone `ShoppingBag` à direita.
- **Botão Flutuante do WhatsApp:** `https://wa.me/5512988287707` posicionado acima da barra fixa no mobile (`bottom-24 lg:bottom-6`) para evitar sobreposição.
- **Depoimentos:** Lista curada em `TEXT_TESTIMONIALS` (sem o antigo depoimento sobre câncer) + modal/lightbox com 7 prints reais no Cloudinary (`PRINT_TESTIMONIALS`).
- **SEO & Dados Estruturados (`index.html`):**
  - Canonical: `https://lotus.nataliahalabi.com.br/`
  - Imagens sociais (`og:image`, `twitter:image`): URL absoluta `https://lotus.nataliahalabi.com.br/capa-video.jpg`
  - Schema JSON-LD: `WebApplication` (`applicationCategory: "Course"`) e `Person` (Natalia Halabi — `https://www.instagram.com/nathalabi`).

---

## ⚙️ Backend, Webhooks & Segurança (`server.ts`)
- **Rotas de IA (autenticadas via Firebase ID Token):**
  - `POST /api/gemini` — Proxy geral para geração via `@google/genai`.
  - `POST /api/oracle` e `POST /api/oracle/stream` — Diagnóstico e mentoria do Oráculo Quântico.
  - `POST /api/metacognition` e `POST /api/metacognition/stream` — Exercícios e respostas de Metacognição.
  - `POST /api/identity` e `POST /api/identity/stream` — Transição de Identidade (Persona A ➔ Persona B).
- **Webhook Eduzz (`POST /api/eduzz/webhook` e `GET /api/eduzz/debug`):**
  - No evento `myeduzz.invoice_paid`, aplica **Filtro de Segurança (Lotus vs HORUS)**: verifica se o `productId` extraído (`data?.items?.[0]?.productId`, `data?.product?.id`, `data?.product_id`, etc.) corresponde a `'3096591'` **OU** se `productName` contém `'reprogramação mental'`. Produtos que não pertencem ao Egrégora Lotus (ex.: HORUS) são ignorados com HTTP 200 sem liberar acesso.
- **Autenticação, Mídia e E-mails:**
  - `POST /api/auth/send-reset-email` — Envio de e-mail de redefinição de senha.
  - `GET /api/test-welcome-email` — Teste de template de boas-vindas via Resend.
  - `POST /api/upload` e `POST /api/admin/upload-cover` — Upload autenticado de imagens para o Cloudinary.
  - `GET /api/health` — Health check do servidor.

---

## 👑 Regras de Acesso e Administração Master
- **Administradores Master:**
  - `gustavomacedo.consultor@gmail.com`
  - `nataliacontilo@gmail.com`
- Possuem imunidade total de bloqueio e acesso ilimitado ao Painel `/app/admin` e à Central de Comando `/app/admin-dados`, com privilégios de impersonação, edição de plano/status, disparo de notificações, gestão de capas e visualização do **Relatório Mensal de Acompanhamento Quântico** do aluno.

---

## 📊 Painel Admin (`Admin.tsx`) e Central de Comando (`AdminDados.tsx`)

### 1. Gestão de Alunos & Relatórios (`src/pages/Admin.tsx`)
- **Filtros na Barra de Busca:** Filtro por texto (`searchTerm` — nome, e-mail ou telefone), por status (`statusFilter` — Todos/Ativo/Bloqueado/Pendente) e por **intervalo de data de criação** (`dateFrom` e `dateTo`, com botão de limpar).
- **Navegação no Topo:** Inclui abas de gestão de alunos, envio de avisos (Push/Sino), inatividade & lembretes, gestão de capas de módulos/meditações e link direto `<Link to="/app/admin-dados">` ("Painel de Dados").
- **Botão "Relatório"** na tabela do Painel Admin que gera um apanhado consolidado do mês do aluno:
  1. Média de Coerência Quântica & Total de Check-ins (com ajuste automático de declínio por inatividade).
  2. Alerta de Inatividade do Aluno (exibe dias inativos e % de perda no Salto Quântico + botão de Copiar Lembrete no WhatsApp).
  3. Gráfico Temporal de Transição de Persona (Persona A ➔ Persona B) com zonas limiares de coerência (0-35%, 35-70%, 70-100%).
  4. Diagnóstico Provável da Crença Limitante (Teste do Eco / Autossabotagem) e Comando de Contra-Ataque.
  5. Mapeamento da Transição Frequencial (Persona A vs Persona B).
  6. Contagem de Sincronicidades e Eventos Ressignificados na Linha do Tempo.
  7. Botão "Copiar Resumo" em formato estruturado para envio ao aluno por WhatsApp ou E-mail.

### 2. Central de Comando & Estratégia (`src/pages/AdminDados.tsx`)
- Painel analítico estratégico alimentado em tempo real pela coleção `users` do Firestore, respondendo: aquisição ("Estamos vendendo?"), retenção/risco ("Estamos perdendo alunos?") e engajamento ("Onde está o gargalo?").
- **Bloco 1 — Alerta Operacional no Topo:** Alerta dinâmico vermelho se `novos7d === 0` e amarelo se `inativos30.length > 10`.
- **Bloco 2 — Visão Geral:** Cards de Total de Alunos, Assinaturas Ativas, Inativos 7d+ e Inativos 30d+ (clicáveis abrindo modal filtrável com link direto de WhatsApp) e Coerência Média.
- **Bloco 3 — Gráficos Recharts:** Novos alunos nos últimos 30 dias (LineChart) e distribuição por faixas de coerência 0-40% / 40-70% / 70-100% (BarChart), além de lista Top 10 Inativos e links externos para GA4 e Microsoft Clarity.
- **Plano Tático Dinâmico ("O Que Fazer Agora?"):** Gera sugestões automáticas (`danger`, `warning`, `success`) baseadas em vendas em 7 dias, crescimento vs. mês anterior, volume de inativos 30d+ e coerência média (< 50%).

---

## ⚡ Lógica de Inatividade e Declínio de Salto Quântico
- Quando o aluno fica 2 ou mais dias sem acessar ou fazer check-in diário:
  1. É aplicado um declínio gradual na coerência quântica e no progresso do salto (ex: 3% por dia inativo após 24h, até 50% máx).
  2. Um banner de **Alerta de Declínio Frequencial** surge no Painel do Aluno (`Dashboard.tsx`) notificando a retração do campo.
  3. É disparada uma **Notificação Push** educada e impactante alertando o aluno que a ausência de registros está desacelerando o seu salto e que ele deve reancorar a Persona B hoje.
  4. No Painel Administrativo (`Admin.tsx`), a badge de inatividade em destaque alerta os administradores/facilitadores.

---

## 🔮 Funcionalidades da Linha do Tempo Quântica (`Timeline.tsx`)
1. **Aba Sincronicidades:** Mapeamento de coincidências significativas e sinais de alinhamento com o campo quântico.
2. **Aba Reescrever o Passado (Ressignificação Quântica):** Processo de alteração do significado de um evento do passado, convertendo significados limitantes (Persona A) em significados de expansão (Persona B).

---

## 📚 Central de Recursos e Manual do Aluno
- **Central de Recursos (`Layout.tsx`):** Modal flutuante que concentra os links para o Manual do Aluno, a instalação PWA do Aplicativo Oficial e os links externos do Plano Matriz (Apresentação). A navegação ocorre por meio do menu compacto inferior e ícones no Layout principal.
- **Manual do Aluno Interno (In-App):** Visualização imersiva nativa (sem redirecionamentos ou abertura em novas abas), com índice lateral de tópicos e navegação "Anterior/Próxima", 100% responsiva para Mobile e Desktop.
- **Downloads Externos:** O manual também está disponível em `/public` em dois formatos (`manual-do-aluno.md` e `manual-do-aluno.html`), podendo ser baixado diretamente do modal sem interromper o aplicativo.

---

## 📄 Regras de Edição
- Não alterar nem remover funções existentes sem solicitação explícita.
- Manter o suporte a administradores masters sincronizado no Firestore (`firestore.rules`) e no código frontend (`AppContext.tsx`, `Admin.tsx`, `AdminDados.tsx`).
- Preservar o filtro de produto Eduzz (`3096591`) no webhook em `server.ts` para não liberar acessos indevidos de outros produtos (ex.: HORUS).
- Atualizar este arquivo (`AGENTS.md`) sempre que novas pastas, rotas, regras ou melhorias estruturais forem adicionadas.
