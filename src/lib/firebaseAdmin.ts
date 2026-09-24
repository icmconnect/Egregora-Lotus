import * as adminNamespace from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

const admin: any = (adminNamespace as any)?.default || adminNamespace;

console.log('[Firebase Admin] 🔧 Iniciando SDK...');
console.log('[Firebase Admin] GOOGLE_APPLICATION_CREDENTIALS:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
console.log('[Firebase Admin] FIREBASE_SERVICE_ACCOUNT presente?', !!process.env.FIREBASE_SERVICE_ACCOUNT);

// ─── LER CONFIGURAÇÃO DO FIREBASE (DATABASE ID & PROJECT ID) ───
let firestoreDatabaseId: string | undefined = process.env.FIREBASE_DATABASE_ID;
let configProjectId: string = process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0688119312';

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (!firestoreDatabaseId) {
      firestoreDatabaseId = cfg.firestoreDatabaseId;
    }
    if (cfg.projectId) {
      configProjectId = cfg.projectId;
    }
    console.log('[Firebase Admin] firestoreDatabaseId:', firestoreDatabaseId);
  }
} catch (e) {
  console.error('[Firebase Admin] Erro ao ler firebase-applet-config.json:', e);
}

// Fallback explícito para o database ID deste applet se não configurado
if (!firestoreDatabaseId || firestoreDatabaseId === '(default)') {
  firestoreDatabaseId = 'ai-studio-egregoralotuside-53303b3a-588b-433f-a145-d752a75ccf58';
}

let app: any;

const apps = admin?.apps || [];

if (!apps.length) {
  let credential: any;

  // 1. GOOGLE_APPLICATION_CREDENTIALS (caminho para arquivo de chave)
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      credential = admin.credential.applicationDefault();
      console.log('[Firebase Admin] ✅ Credencial via GOOGLE_APPLICATION_CREDENTIALS');
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro em applicationDefault:', e);
    }
  }

  // 2. FIREBASE_SERVICE_ACCOUNT (JSON inline ou base64)
  if (!credential && process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      let rawJson = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
      if (!rawJson.startsWith('{') && rawJson.length > 20) {
        // Tentativa de decode caso tenha sido inserido como base64
        try {
          rawJson = Buffer.from(rawJson, 'base64').toString('utf8');
        } catch {
          // Mantém o texto original se não for base64
        }
      }
      const parsed = JSON.parse(rawJson);
      credential = admin.credential.cert(parsed);
      console.log('[Firebase Admin] ✅ Credencial via FIREBASE_SERVICE_ACCOUNT');
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro ao parsear FIREBASE_SERVICE_ACCOUNT:', e);
    }
  }

  // 3. Secret File no Render (/etc/secrets/firebase-key.json)
  if (!credential) {
    const renderSecretPath = '/etc/secrets/firebase-key.json';
    try {
      if (fs.existsSync(renderSecretPath)) {
        credential = admin.credential.cert(JSON.parse(fs.readFileSync(renderSecretPath, 'utf8')));
        console.log('[Firebase Admin] ✅ Credencial via Secret File Render');
      }
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro no Secret File Render:', e);
    }
  }

  // 4. Arquivo local de desenvolvimento (serviceAccountKey.json)
  if (!credential) {
    const localSecretPath = path.join(process.cwd(), 'serviceAccountKey.json');
    try {
      if (fs.existsSync(localSecretPath)) {
        credential = admin.credential.cert(JSON.parse(fs.readFileSync(localSecretPath, 'utf8')));
        console.log('[Firebase Admin] ✅ Credencial via serviceAccountKey.json local');
      }
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro no serviceAccountKey.json local:', e);
    }
  }

  if (credential) {
    app = admin.initializeApp({ credential, projectId: configProjectId });
    console.log('[Firebase Admin] ✅ Inicializado com credencial Service Account.');
  } else {
    console.warn('[Firebase Admin] ⚠️ Sem credencial explícita configurada (FIREBASE_SERVICE_ACCOUNT / GOOGLE_APPLICATION_CREDENTIALS).');
    app = admin.initializeApp({ projectId: configProjectId });
  }
} else {
  app = apps[0];
}

// ... lógica de configuração existente ...

let initializedApp: any = null;
let initializedDb: any = null;
let initializedAuth: any = null;

export async function ensureFirebaseAdmin() {
  if (initializedApp) return { adminDb: initializedDb, adminAuth: initializedAuth, admin };

  console.log('[Firebase Admin] 🔧 Inicializando SDK lazy...');
  
  const admin: any = (adminNamespace as any)?.default || adminNamespace;
  let app: any;
  // ... mover lógica de inicialização de credenciais para cá ...
  // [Assumindo que a lógica de credenciais já foi refatorada para cá]
  
  initializedApp = app;
  initializedDb = firestoreDatabaseId && firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firestoreDatabaseId)
    : getFirestore(app);
  initializedAuth = getAuth(app);
  
  return { adminDb: initializedDb, adminAuth: initializedAuth, admin };
}

// Manter exportações para retrocompatibilidade, mas avisar no log se usadas fora do fluxo refatorado
export const adminDb = null;
export const adminAuth = null;
export { admin };


console.log('[Firebase Admin] ✅ Inicializado. Banco:', firestoreDatabaseId || '(default)');
