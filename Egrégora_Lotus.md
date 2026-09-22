# ÉGRÉGORA LOTUS — Documentação & Registro Consolidado do Projeto

## 📌 Visão Geral da Plataforma
O **Egrégora Lotus** é uma plataforma quântica de transformação pessoal e reprogramação mental estruturada em 4 fases arquetípicas da jornada de consciência (Despertar, Desconstrução, Ancoragem e Salto Quântico).

---

## 👑 Administração Master & Regras de Acesso
- **Administradores Master:**
  - `gustavomacedo.consultor@gmail.com`
  - `nataliacontilo@gmail.com`
- Possuem imunidade total de bloqueio e acesso ao Painel `/app/admin` com privilégios de impersonação, edição de plano e emissão do Relatório Mensal de Acompanhamento Quântico.

---

## 🎥 Sistema de Vídeos e Player Quântico (`QuantumVideoPlayer.tsx` & `VideoModal.tsx`)

### 1. Arquitetura do Player:
- **Fake Fullscreen CSS**: O modo tela cheia não utiliza a instável API nativa `requestFullscreen()` em dispositivos móveis, e sim o redimensionamento fluido controlado por estado React (`isFullscreen`) e classes Tailwind (`fixed inset-0 z-[9999] bg-black`).
- **Isolamento de Containing Block**: No `VideoModal.tsx`, a classe `backdrop-blur-md` é desativada durante a tela cheia para evitar o aprisionamento do layout com `position: fixed`.
- **YouTube IFrame API**: Carregamento assíncrono controlado via singleton Promise, suprimindo branding/recomendações e garantindo que o iframe ocupe 100% da viewport através de `setSize(window.innerWidth, window.innerHeight)` com listeners automáticos para redimensionamento e rotação de tela (`orientationchange`).
- **Barra de Máscara Inferior**: Bloqueio visual nos 9% inferiores em modo normal para ocultar links externos do YouTube.

---

## 🎧 Seção Spotify de Meditações (`SpotifyMeditationsSection.tsx`)
- **Numeração Sequencial**: Badges numéricas elegantes (01, 02, etc.) nos cards de meditação.
- **Fallback Automático de Capa**: Imagens padrão elegantes via Google Drive para meditações sem capa customizada cadastrada.
- **Masked Player Modal**: Modal com `clip-path` inteligente sobre o iframe do Spotify, garantindo que o usuário tenha acesso aos controles de áudio sem distrações de interface externas.

---

## ⚡ Lógica de Inatividade e Declínio Frequencial
- **Ajuste de Salto**: 2 ou mais dias sem check-in diário aplicam declínio gradual no campo quântico (3% ao dia após 24h, até o máximo de 50%).
- **Notificações**: Banner de alerta de declínio no `Dashboard.tsx` e notificação push alertando para reancoragem da Persona B.
- **Relatório Admin**: Indicador destacado de dias inativos e botão de envio de lembrete via WhatsApp no `Admin.tsx`.

---

## 🔮 Linha do Tempo Quântica (`Timeline.tsx`)
1. **Aba Sincronicidades:** Registro e pontuação de alinhamentos do campo.
2. **Aba Reescrever o Passado (Ressignificação Quântica):** Transformação de crenças da Persona A em significados expansivos da Persona B.

---

## 📚 Central de Recursos & PWA
- **Modal Flutuante (`Layout.tsx`)**: Hub central para o Manual do Aluno, instalação do PWA e links do Plano Matriz.
- **Manual do Aluno Interno**: Visualizador nativo in-app com navegação por capítulos, suporte a Markdown e download estático em `/public/manual-do-aluno.md`.
