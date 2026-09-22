# Estrutura do Projeto "Campo Quântico - Diário de Consciência"

Este documento detalha a arquitetura, estrutura de arquivos e todas as funcionalidades implementadas no aplicativo para servir de contexto para futuras melhorias.

## 🛠 Tecnologias Utilizadas
- **Frontend:** React (Vite) + TypeScript
- **Estilização:** Tailwind CSS + Lucide React (ícones) + Framer Motion (animações)
- **Backend & Banco de Dados:** Firebase (Authentication + Firestore)
- **Gerenciamento de Estado:** React Context API sincronizado com Firestore e LocalStorage.

## 📂 Estrutura de Diretórios e Arquivos

### `/src`
- **`App.tsx`**: Ponto de entrada das rotas da aplicação (React Router). Define a casca (`Layout`) e as páginas filhas.
- **`main.tsx`**: Ponto de montagem da aplicação React.
- **`types.ts`**: Tipagens globais da aplicação (interfaces para `Persona`, `CheckIn`, `TimelineEvent`, `AppState`).

### `/src/lib`
- **`firebase.ts`**: Configuração e inicialização do Firebase (App, Auth, Firestore). Contém as funções de login com Google (`loginWithGoogle`) e logout (`logout`).
- **`utils.ts`**: Funções utilitárias, como o `cn` para mesclar classes do Tailwind.

### `/src/context`
- **`AppContext.tsx`**: Provedor de estado global da aplicação. 
  - Gerencia o estado do usuário (`user`) e status de carregamento (`loading`) do Firebase Auth.
  - Mantém e atualiza o estado geral do app (`checkIns`, `timeline`, `personaA`, `personaB`).
  - Sincroniza bidirecionalmente com o Firestore (coleção `user_data/{userId}`) em tempo real via `onSnapshot` e com o LocalStorage como fallback.
  - Funções expostas: `updatePersonaA`, `updatePersonaB`, `addCheckIn`, `addTimelineEvent`, `resetState`.

### `/src/components`
- **`Layout.tsx`**: Estrutura principal da tela com barra de navegação lateral (desktop) e inferior (mobile). Contém:
  - Saudação personalizada com o e-mail/nome do usuário no canto superior esquerdo.
  - Verificação de autenticação: Redireciona usuários não logados para a página de Login.
  - Lógica de acesso Admin: Exibe o menu "Admin" apenas se o e-mail for `gustavomacedo.consultor@gmail.com`.
  - Botão de "Ponto Zero (Pânico)" e "Sair" (Logout).
- **`QuantumOrb.tsx`**: Componente visual do "Campo Quântico" que reage à Frequência Energética. 
  - Calcula a Coerência Média baseada nos check-ins do usuário.
  - Renderiza partículas dinâmicas em cores vinho, dourado ou neon cyan, dependendo do score, utilizando `motion` para animações fluidas e contínuas.

### `/src/pages` (Telas e Menus do Sistema)

1. **`Login.tsx` (`/login`)**
   - **Função:** Tela de entrada do sistema.
   - **Descrição:** Permite login via conta Google (que abrange e-mails normais, contas do iPhone associadas ao Google, etc.). Os dados são armazenados na nuvem.

2. **`Dashboard.tsx` (`/` - Painel Principal)**
   - **Função:** Resumo diário e visão geral do estado quântico.
   - **Descrição:** Exibe o componente `QuantumOrb`, barra de progresso da evolução quântica, e resumos das duas personas (Identidade Antiga vs Nova Identidade).

3. **`Identity.tsx` (`/identidade` - Identidade)**
   - **Função:** Definição e mapeamento de Personas.
   - **Descrição:** Permite editar os detalhes de Pensamentos, Comportamentos e Sentimentos da "Persona A" (Quem eu era) e "Persona B" (Quem eu escolho ser).

4. **`CheckIn.tsx` (`/checkin` - P+C+S)**
   - **Função:** Diário de Gratidão e Intenções Diárias.
   - **Descrição:** Formulário onde o usuário avalia de 1 a 10 seus Pensamentos (P), Comportamentos (C) e Sentimentos (S).
   - Registra também a ação alinhada ao "Eu Quântico", a Gratidão do dia e as Intenções para o Salto Quântico. Salva tudo via contexto e envia ao Firestore.

5. **`History.tsx` (`/historico` - Histórico)**
   - **Função:** Consulta de registros passados.
   - **Descrição:** Lista de todos os check-ins organizados cronologicamente, exibindo os níveis (P, C, S), percentual de coerência e as anotações do dia (Gratidão, Intenção, Decisão).

6. **`Timeline.tsx` (`/timeline` - Linha do Tempo)**
   - **Função:** Registro de eventos e ressignificação.
   - **Descrição:** Onde o usuário adiciona grandes eventos (desafios, conquistas, curas) e documenta como ele via o evento ("Velho Significado") e como ele o vê agora ("Novo Significado").

7. **`Meditation.tsx` (`/meditacao` - Meditação)**
   - **Função:** Módulo de áudio e elevação de frequência.
   - **Descrição:** Contém meditações guiadas pré-definidas ("Salto Quântico para Abundância", "Desconexão da Matriz", etc.). Possui um player embutido, exibe textos inspiracionais e, ao concluir, eleva o score/frequência energética do usuário com um novo registro automático no histórico.

8. **`Wisdom.tsx` (`/sabedoria` - Sabedoria)**
   - **Função:** Biblioteca de conteúdos.
   - **Descrição:** Uma base de conhecimento fictícia com artigos, ferramentas (Frequências Solfeggio, Geometria Sagrada) e ensinamentos sobre a jornada.

9. **`Admin.tsx` (`/admin` - Painel Admin)**
   - **Função:** Painel restrito aos desenvolvedores/criadores do método.
   - **Descrição:** Só é exibido para o e-mail de administrador definido (`gustavomacedo.consultor@gmail.com`). Busca diretamente no Firestore todos os usuários cadastrados, exibindo o Nome, E-mail e o momento do Último Login.

## 🗄 Modelo de Banco de Dados (Firestore Blueprint)

- **`users/{userId}`**: Salva dados básicos do usuário que logou (e-mail, nome, timestamp do último login). Essencial para a tela Admin.
- **`user_data/{userId}`**: Mantém todo o estado do app do usuário de maneira centralizada (Personas, Check-ins e Timeline), refletindo o `AppState` utilizado pelo contexto React.

## 🚀 Novidades da Versão 2.0 (Gamificação & Inteligência Quântica)

### IA MENTORA (Google Gemini)
- **`src/lib/gemini.ts`**: Integração com a API do Gemini. 
- A cada novo **Check-In**, a IA atua como o **Mentor Quântico**, analisando o nível atual de P+C+S (Pensamentos, Comportamentos, Sentimentos), a intenção e a decisão do usuário, para gerar um insight/conselho personalizado em tempo real focado em Terapia Quântica (exibido na tela de conclusão do Check-In).

### Gamificação (Níveis Quânticos e Missões)
- **`src/context/MissionsContext.tsx`**: Provedor do sistema de missões. Gera diariamente missões fixas (Meditar, Check-in, Gratidão) e aleatórias (Ressignificar, Afirmação, Ação). 
- Ao concluir missões, o usuário ganha pontos de frequência (XP) adicionados ao campo, com registro silencioso no histórico.
- O Dashboard agora exibe a progressão de Níveis ("Observador Iniciante", "Co-Criador Consciente", "Alquimista do Campo", "Mestre do Salto Quântico") com base no volume de check-ins e ressignificações (Timeline).
- **`src/components/MissionsPanel.tsx`**: Interface do usuário para visualizar e clicar para completar as missões do dia.

### Dashboard Evoluído
- Integração da biblioteca **Recharts** para mapear visualmente e de forma interativa a Coerência Vibracional dos últimos 14 dias em um gráfico de área fluida, simulando frequências de onda.
- Exibição de Missões e Barra de Progresso do Nível Atual.

### Meditação Aprimorada
- **Módulo de Áudio (`Meditation.tsx`)**: Atualizado para suportar um Player nativo com trilhas pré-definidas.
- Mostra Barra de Progresso da meditação.
- Após concluída a sessão, gera um Check-In positivo automático com bônus na Frequência Energética global do usuário.

## 🚀 Novidades da Versão 2.2 (Diário & Aprimoramentos de Logs)

### Diário de Gratidão Quântica (`CheckIn.tsx`)
- Adicionado o Diário de Gratidão Quântica, permitindo que os usuários registrem 3 intenções ou motivos de gratidão.
- Estes registros são salvos juntamente com o check-in diário, enriquecendo o armazenamento no Firestore (`quantumGratitudes`).

### Visibilidade e Exportação de Logs (`Admin.tsx`)
- Removido o truncamento (limite de 200px) dos e-mails no painel Admin, para que os e-mails sejam totalmente visíveis.
- Adicionado um botão "Copiar Emails" para facilitar a exportação rápida dos e-mails dos usuários reais (ocultando os visitantes anônimos).

## 🚀 Novidades da Versão 2.1 (Otimizações Mobile, Áudio & Tempo Real)

### Painel Admin em Tempo Real (`Admin.tsx`)
- Refatorado para utilizar uma assinatura ativa via `onSnapshot` do Firestore. Os novos acessos e cadastros de usuários aparecem instantaneamente na lista sem necessidade de atualizar a página.
- Remoção do ordenamento direto na query do Firestore em favor de um algoritmo de ordenação robusto no lado do cliente (JS). Isso evita que usuários recém-criados ou que não possuam o campo `lastLoginAt` sejam ocultados silenciosamente.

### Correção de Áudio PWA & iOS (`sw.js`)
- Configurado o Service Worker (`sw.js`) para interceptar e ignorar completamente requisições de mídia do tipo `Range` ou com destino `audio`/`video` (incluindo o domínio de streaming `soundhelix.com` e arquivos `.mp3`). 
- Isso resolve o problema crônico do iOS Safari de pausar ou cortar o som em conexões 4G ("faz um barulhinho e some") devido a restrições de cache de pacotes de dados.

### Player de Meditação de Dupla Camada (`Meditation.tsx`)
- Implementado um player que combina o áudio instrumental nativo em streaming (`audioUrl`) com a síntese de osciladores de ondas binaurais e frequências Solfeggio locais (`QuantumSynth`), gerando uma ambientação quântica imersiva e relaxante.
- O controle do player está integrado à barra de carregamento e estado real das faixas. Ao clicar em Play/Pause, ambos os áudios iniciam ou param em perfeita harmonia.
- Exibição de um spinner de carregamento interativo no próprio botão de Play quando a faixa estiver fazendo o buffer inicial na rede móvel.

### Dismiss de Modais via Backdrop (UX Mobile)
- Atualizado o modal do assistente de instalação PWA (`InstallPWA.tsx`) e o modal de alinhamento "Ponto Zero" (`Layout.tsx`) para fechar instantaneamente quando o usuário tocar em qualquer parte cinza/borrada do fundo (backdrop). Isso remove barreiras de acesso e torna a navegação em celulares 100% natural.

## 🚀 Novidades da Versão 3.0 (Transformação Super App Quântico)

### 1. Player de Frequências Quânticas Solfeggio & Binaurais (`QuantumFrequencyPlayer.tsx` & `Meditation.tsx`)
- **Síntese de Áudio em Tempo Real via Web Audio API**: Gerador local de osciladores para frequências Solfeggio (174Hz, 285Hz, 396Hz, 417Hz, 528Hz, 639Hz, 741Hz, 852Hz, 963Hz) e frequências de estado cerebral (Delta, Theta, Alpha, Beta, Gamma).
- **Processamento Estéreo para Ondas Binaurais**: Utilização de `ChannelMergerNode` para separar canais esquerdo e direito, produzindo o diferencial exato em Hertz para entrainment cerebral em fones de ouvido.
- **Temporizador com Fade-Out Gradual**: Timer configurável (5min, 15min, 30min, 60min) que reduz suavemente o ganho do master antes de pausar a reprodução.

### 2. Mapeamento Visual da Matriz de Crenças (`BeliefMatrixGraph.tsx` & `Identity.tsx`, `History.tsx`)
- **Visualização de Grafo de Transmutação**: Mapeamento interativo de nós representando as crenças limitantes da Persona A transmutadas nos decretos de poder da Persona B.
- **Animações de Conexão Quântica**: Animação SVG com pulso quântico demonstrando o vetor de transformação do "Eu Antigo" para o "Eu Quântico".
- **Modal de Detalhes da Nó de Crença**: Ao clicar em qualquer nó, é exibida a análise comparativa entre os pensamentos, sentimentos e ações da persona A versus B.

### 3. Campo Coletivo em Tempo Real (`CollectiveFieldWidget.tsx` & `Dashboard.tsx`)
- **Presença Coletiva via Firestore**: Sincronização em tempo real via `onSnapshot` na coleção `collective_field/global_presence` para contar a quantidade de praticantes conectados no applet.
- **Meditação em Egrégora Sincronizada**: Modal de meditação coletiva com sincronização visual e contagem de praticantes em estado de ressonância.

### 4. Gerador e Compartilhamento de Cards de Decreto (`DecreeCardModal.tsx`)
- **Renderização Dinâmica em HTML Canvas API**: Conversão instantânea de decretos, intenções e scores de coerência quântica em imagens PNG estilizadas em estilo luxo quântico com gradientes escuros e fios de ouro.
- **Exportação e Compartilhamento Nativo**: Botões de "Download PNG" e compartilhamento via Web Share API (WhatsApp, Instagram, Telegram) em celulares e computadores.

### 5. Notificações do Teste do Eco no PWA (`lib/notifications.ts` & `public/sw.js`)
- **Integração com Service Worker**: O arquivo `public/sw.js` conta com um handler `notificationclick` que foca na aba ativa do applet ou abre a rota `/app/oraculo` ao clicar na notificação do Teste do Eco.
- **Agendamento Inteligente**: Sistema de notificações locais acionadas conforme horários estratégicos definidos no perfil de recodificação do usuário.

## 🚀 Próximos Passos (Para IA Copilot)
Ao ler essa estrutura, sinta-se à vontade para sugerir expansões nos módulos, missões semanais, sistema de comunidade, marketplace, exportação em PDF e melhorias de performance como PWA ou offline-first. O app está consolidado em um Super App completo.
