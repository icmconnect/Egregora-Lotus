# Auditoria de Segurança Somente Leitura - Egrégora Lotus

**Data da Auditoria:** 2026-09-03
**Versão Identificada:** 1.0.0

---

## 1. FORMATO DO RELATÓRIO

| ID | Área | Achado | Evidência | Severidade | Impacto possível | Recomendação | Necessita backend | Necessita config externa | Bloqueia lançamento | Responsável sugerido |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 001 | Autenticação | Fallback de Auth em LocalStorage | `src/lib/firebase.ts` | Alto | Usuário pode falsificar identidade guest | Implementar Auth server-side ou restringir fallback | Sim | Não | Sim | Desenvolvedor |
| 002 | Autorização | Admins hardcoded em código | `src/pages/Admin.tsx` | Médio | Exposição de e-mails de admins no front-end | Mover para custom claims do Firebase Auth | Sim | Não | Não | Desenvolvedor |
| 003 | Banco de Dados | Firestore Rules abertas em algumas coleções | `/firestore.rules` | Alto | Acesso indevido a dados de outros alunos | Restringir regras e validar ownership | Sim | Não | Sim | Desenvolvedor |
| 004 | Storage | Dados sensíveis no LocalStorage | `src/lib/firebase.ts` | Médio | Vulnerabilidade XSS para roubo de sessão | Utilizar cookies seguros ou Firestore | Não | Não | Não | Desenvolvedor |

---

## 2. TOP 5 RISCOS CRÍTICOS

1. **Fallback de Autenticação em LocalStorage:** A lógica de fallback em `src/lib/firebase.ts` permite a criação de sessões guest baseadas inteiramente em LocalStorage, sem validação segura no backend, facilitando impersonação.
2. **Exposição de E-mails de Admin:** E-mails de administradores master estão visíveis no código fonte (`src/pages/Admin.tsx` e `firestore.rules`).
3. **Privilégios de Administrador:** A validação de admin é feita no front-end e em regras de segurança do Firestore baseadas apenas no e-mail. Não há custom claims robustas.
4. **Proteção de coleções no Firestore:** Algumas coleções (ex: `team_invites`, `user_missions`) possuem permissão de leitura/escrita aberta (`allow read, write: if true;`).
5. **Persistência de Dados Sensíveis:** O uso de LocalStorage para `quantum_guest_session` pode expor dados se o dispositivo for compartilhado.

---

## 3. TOP 10 AÇÕES ANTES DE PRODUÇÃO

1. **Refatorar Auth de Fallback:** Remover a lógica que aceita LocalStorage como fonte da verdade para autenticação. (Desenvolvedor)
2. **Implementar Custom Claims:** Mover a verificação de admin para Custom Claims no Firebase Auth. (Desenvolvedor)
3. **Endurecer Firestore Rules:** Fechar o acesso às coleções públicas (`allow read, write: if true;`) restringindo-as a usuários autenticados ou admin. (Desenvolvedor)
4. **Remover e-mails hardcoded:** Remover e-mails de admin do código fonte e movê-los para variáveis de ambiente protegidas ou banco. (DevOps/Desenvolvedor)
5. **Revisar Segurança de LocalStorage:** Limpar todos os dados sensíveis no `logout` e evitar guardar tokens ou sessões customizadas. (Desenvolvedor)
6. **Auditoria de pagamentos:** Garantir que nenhum fluxo de pagamento pode ser bypassado pelo cliente. (A validar)
7. **Configurar Headers de Segurança:** Adicionar CSP (Content Security Policy) no servidor (`server.ts` ou via Cloud Run). (DevOps)
8. **Configurar HTTPS:** Garantir que o ambiente de produção está rodando exclusivamente em HTTPS. (DevOps)
9. **Configurar Backups do Firestore:** Habilitar backups automatizados no Console do Firebase. (Administrador)
10. **Testes de Privacidade:** Garantir que a política de privacidade está linkada e que há fluxo de exclusão de dados. (Advogado/Desenvolvedor)

---

## 4. ITENS QUE PODEM ESPERAR

- Auditoria de acessibilidade detalhada (WCAG) em todos os componentes.
- Implementação de rate limiting rigoroso em todas as APIs.
- Refinamento de logs para conformidade total com LGPD.

---

## 5. CHECKLIST DE LANÇAMENTO

- [ ] Autenticação (Fallback removido)
- [ ] Papéis (Custom claims implementadas)
- [ ] Banco (Rules blindadas)
- [ ] Segredos (Nenhum hardcoded)
- [ ] Pagamentos (Validação backend)
- [ ] Webhook (Validado)
- [ ] Privacidade (Termos e LGPD)
- [ ] Termos (Aceite no cadastro)
- [ ] Backup (Firestore habilitado)
- [ ] Logs (Monitoramento)
- [ ] Monitoramento (Firebase Performance/Crashlytics)
- [ ] HTTPS (Ativo)
- [ ] Suporte (Canais ativos)
- [ ] Testes (Fluxo end-to-end)

---

## 6. LIMITAÇÕES DA AUDITORIA

Este relatório é baseado **exclusivamente** na análise estática do código e configurações disponíveis no repositório. Não foi possível testar:
- Comportamento em tempo de execução (runtime).
- Configurações do ambiente de produção (Cloud Run, CORS real, etc.).
- APIs de terceiros não integradas no código acessível.
- Testes humanos de penetração (pentest).
