import * as adminNamespace from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

const admin: any = (adminNamespace as any)?.default || adminNamespace;

console.log('[Firebase Admin] Iniciando SDK...');
console.log('[Firebase Admin] GOOGLE_APPLICATION_CREDENTIALS:', process.env.GOOGLE_APPLICATION_CREDENTIALS);
console.log('[Firebase Admin] FIREBASE_SERVICE_ACCOUNT presente?', !!process.env.FIREBASE_SERVICE_ACCOUNT);

let app: any;

const apps = admin?.apps || [];

if (!apps.length) {
  let credential: any;

  // 1. PRIORIDADE: GOOGLE_APPLICATION_CREDENTIALS (arquivo apontado por env var)
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      console.log('[Firebase Admin] Tentando via GOOGLE_APPLICATION_CREDENTIALS');
      credential = admin.credential.applicationDefault();
      console.log('[Firebase Admin] ✅ Credencial via applicationDefault()');
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro em applicationDefault:', e);
    }
  }

  // 2. FALLBACK: env var FIREBASE_SERVICE_ACCOUNT com JSON inline
  if (!credential && process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      console.log('[Firebase Admin] ✅ Parseando FIREBASE_SERVICE_ACCOUNT');
      credential = admin.credential.cert(parsed);
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro ao parsear FIREBASE_SERVICE_ACCOUNT:', e);
    }
  }

  // 3. FALLBACK: tenta inicializar sem credencial explícita (Google descobre sozinho)
  if (!credential) {
    console.log('[Firebase Admin] Tentando inicialização padrão (auto-discovery)');
    try {
      app = admin.initializeApp({
        projectId: 'gen-lang-client-0688119312',
      });
      console.log('[Firebase Admin] ✅ Inicializado em modo auto-discovery');
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro em auto-discovery:', e);
    }
  }

  if (credential) {
    app = admin.initializeApp({ credential });
    console.log('[Firebase Admin] ✅ Inicializado com credencial');
  } else if (!app) {
    console.error('[Firebase Admin] ⚠️ Usando apenas projectId');
    app = admin.initializeApp({ projectId: 'gen-lang-client-0688119312' });
  }
} else {
  app = apps[0];
}

export const adminDb = getFirestore(app);
export const adminAuth = getAuth(app);
export { admin };
