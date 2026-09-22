# Diário de Alterações (Change Log)

Todas as alterações estruturais, correções e atualizações realizadas no ecossistema do projeto **Egrégora Lotus** são registradas neste histórico.

---

## [1.1.0] - 03/09/2026

### 🛡️ Segurança e Proteção (Remediação de Segurança - Fase 1)
* **Removidos fallbacks baseados em LocalStorage:** Excluída toda gravação e leitura de sessão alternativa na chave `quantum_guest_session` no arquivo `src/lib/firebase.ts` e `src/context/AppContext.tsx`.
* **Fluxo de Conexão Anônima Criptografada:** Implementada autenticação anônima oficial via `signInAnonymously` do Firebase Auth para visitantes.
* **Eliminação de credenciais estáticas:** Removidos todos os e-mails administrativos estáticos (`gustavomacedo.consultor@gmail.com`, `nataliacontilo@gmail.com`) de todos os arquivos de código (`src/context/AppContext.tsx`, `src/pages/Admin.tsx`).
* **Claims-Based Authorization (RBAC):** Atualizada a verificação de administrador master no frontend para basear-se puramente em Custom Claims com `getIdTokenResult()`.
* **Isolamento de Coleções do Banco:** Reescrito o arquivo `/firestore.rules` sob política rígida de *Deny-by-Default*. Todo dado de aluno está isolado sob seu ID e o painel administrativo requer validação real do token.
* **Middleware de Backend Securizado:** Adicionado middleware de autenticação no Express (`server.ts`) para extrair o cabeçalho `Authorization: Bearer <ID_TOKEN>` e validar assinaturas/expirações via Firebase Auth REST API, bloqueando chamadas externas ilegítimas para os segredos do Gemini.
* **Atualização de Chamadas de fetch:** Modificados os envios de dados para `/api/gemini`, `/api/oracle` e `/api/oracle/stream` para anexar o token de autenticação oficial nos cabeçalhos.

### 📄 Documentação Técnica Adicionada
* Criado `/docs/security-remediation-2026-09-03.md` detalhando as ações de remediação.
* Criado `/docs/auth-and-roles.md` definindo os fluxos de login e papéis suportados.
* Criado `/docs/security-baseline.md` estipulando diretrizes e políticas de segurança para novos códigos.
* Criado `/docs/change-log.md` (este documento).
