# Diretrizes de Segurança e Linha de Base (Security Baseline)

Este documento define as diretrizes obrigatórias de segurança que devem ser respeitadas em futuras modificações de código e novas implementações no projeto **Égrégora Lotus**.

---

## 🛑 1. Autenticação e Sessão
1. **Nunca use LocalStorage/SessionStorage para dados de sessão:** Toda autenticação e validação de sessão devem residir nos cookies seguros de sessão ou no estado oficial do SDK de autenticação do Firebase.
2. **Proibição de Bypass:** É estritamente proibido criar caminhos, flags, "shadow logins" ou contas simuladas de backdoor de qualquer tipo para contornar o fluxo oficial do Firebase Auth.
3. **Mínimo de Complexidade:** Senhas de e-mail devem ter no mínimo 6 caracteres, verificados rigidamente no cliente e nas regras de autenticação do servidor.

---

## 🛡️ 2. Controle de Acesso e Banco (Firestore Rules)
1. **Regra de Rejeição Padrão (Deny-by-Default):** Por padrão, toda nova coleção do Firestore deve ter permissões desabilitadas (`allow read, write: if false`). Apenas libere acessos cirúrgicos e devidamente autenticados.
2. **Isolamento de Proprietário:** Nenhum registro criado por um aluno deve ser acessível para leitura ou alteração por outro aluno sem autorização expressa no banco. Sempre filtre as regras usando:
   `allow read, write: if request.auth != null && request.auth.uid == userId;` (ou referenciando `resource.data.userId`).
3. **Privilégios de Administrador:** A validação de privilégios administrativos no banco deve utilizar a função de verificação centralizada `isAdmin()` e nunca strings locais ou e-mails em texto puro.

---

## 🔒 3. Proteção de Chaves de API e Secrets
1. **Segredos no Servidor (Zero API Keys no Cliente):** Chaves sensíveis como `GEMINI_API_KEY`, tokens de faturamento de pagamentos e chaves privadas do Firebase Admin devem ser mantidas estritamente no servidor backend (`/server.ts`) e carregadas por variáveis de ambiente via `.env`.
2. **Acesso Público Restrito:** Informações públicas de configuração do Firebase localizadas em `/firebase-applet-config.json` são aceitáveis para inicialização do client SDK, mas nunca devem conter credenciais administrativas.
3. **Sem Chaves em Repositórios:** Chaves de API em texto puro nunca devem ser persistidas em controle de versão. O arquivo `.env.example` deve documentar a existência de chaves exigidas sem expor seus valores de produção.

---

## 🛡️ 4. Sanatização de Entradas (XSS / Injeção)
1. **Renderização Segura:** Evite o uso de `dangerouslySetInnerHTML` ou APIs equivalentes. Caso use bibliotecas de markdown como `react-markdown`, assegure-se de que a biblioteca trate a sanatização de scripts inline por padrão.
2. **Validação de Payload:** payloads de API de entrada devem ser validados quanto a tipos e formatos no backend Express para impedir estouros de buffer ou injeções lógicas maliciosas no processamento de linguagem natural do Gemini.
