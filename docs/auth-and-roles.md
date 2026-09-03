# Arquitetura de Autenticação e Funções (RBAC)

Este documento detalha o funcionamento e fluxo de Autenticação e Controle de Acesso Baseado em Funções (RBAC) do projeto **Égrégora Lotus**.

---

## 👥 1. Provedores de Autenticação
O aplicativo suporta três modalidades seguras de login:

1. **Google Sign-In:** Autenticação federada que gera credenciais validadas diretamente pelo provedor oficial do Google.
2. **E-mail & Senha:** Login tradicional seguro por Firebase Auth com exigência de senhas de no mínimo 6 caracteres.
3. **Autenticação Anônima:** Login de visitante/anônimo temporário oficializado via Firebase Auth, permitindo interações no Campo Quântico sem necessidade imediata de dados cadastrais, mas mantendo a sessão protegida e isolada.

---

## 🛡️ 2. Controle de Acesso (RBAC)
O controle de acesso é implementado em múltiplos níveis de segurança:

| Função (Role) | Tipo de Autenticação | Coleções Acessíveis | Privilégios |
|---|---|---|---|
| **Visitante Anônimo** | Anônima (Firebase) | Suas próprias coleções (`users/{uid}`, `user_data/{uid}`, `user_missions`, `checkins`, `timeline_events`, `syncronicities`) | Apenas leitura e escrita de seus próprios registros. Sem permissão de convites. |
| **Aluno Registrado** | E-mail/Senha ou Google | Suas próprias coleções + Visualização de Transmissões (`broadcasts`) | Leitura e escrita de seus dados. Pode adicionar e gerenciar membros de sua equipe (auxiliares) nos limites do seu plano. |
| **Administrador Master** | E-mail/Senha ou Google (com claims customizadas) | **Todas as coleções** (Visibilidade Total) | Visualização, alteração de status/plano de alunos, personificação de alunos, criação de transmissões globais, visualização de relatórios. |

---

## ⚡ 3. Mecanismo Técnico de Verificação de Admin (Claims Customizadas)

### A. No Cliente (React)
Para decidir se exibe ou esconde elementos administrativos (como o menu de navegação `/app/admin`), o aplicativo utiliza o método `getIdTokenResult(true)` fornecido pelo SDK do Firebase Auth:

```typescript
useEffect(() => {
  if (firebaseUser) {
    firebaseUser.getIdTokenResult(true)
      .then((tokenResult) => {
        setIsMasterAdmin(tokenResult.claims.admin === true);
      })
      .catch((err) => {
        console.error("Erro ao ler custom claims:", err);
        setIsMasterAdmin(false);
      });
  } else {
    setIsMasterAdmin(false);
  }
}, [firebaseUser]);
```

### B. Nas Regras de Banco (Firestore)
Para garantir que as requisições de leitura/escrita não possam ser forjadas, o arquivo `firestore.rules` possui uma função híbrida que valida o token JWT ou o papel salvo no registro físico do usuário de forma segura:

```javascript
function isAdmin() {
  return request.auth != null && (
    request.auth.token.admin == true ||
    (exists(/databases/$(database)/documents/users/$(request.auth.uid)) && 
     (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin" ||
      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdmin == true))
  );
}
```

### C. No Servidor de APIs de IA (Express)
Todas as requisições feitas do cliente para as APIs do Gemini (`/api/gemini`, `/api/oracle`, `/api/oracle/stream`) enviam o cabeçalho `Authorization: Bearer <ID_TOKEN>`.
O servidor Express valida a assinatura e expiração do ID Token contra as APIs oficiais da Google:

```typescript
const response = await fetch(
  `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken })
  }
);
```

Desta forma, os segredos de inteligência artificial e as cotas de consumo do projeto estão completamente blindados contra chamadas abusivas de terceiros.
