import * as adminNamespace from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

export const admin: any = (adminNamespace as any)?.default || adminNamespace;

let _adminDb: any = null;
let _adminAuth: any = null;
let _initialized = false;

// ─── LER CONFIGURAÇÃO DO FIREBASE ───
let firestoreDatabaseId: string | undefined = process.env.FIREBASE_DATABASE_ID;
let configProjectId: string = process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0688119312';

try {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (!firestoreDatabaseId) firestoreDatabaseId = cfg.firestoreDatabaseId;
    if (cfg.projectId) configProjectId = cfg.projectId;
  }
} catch (e) {
  console.error('[Firebase Admin] Erro ao ler config:', e);
}

if (!firestoreDatabaseId || firestoreDatabaseId === '(default)') {
  firestoreDatabaseId = 'ai-studio-egregoralotuside-53303b3a-588b-433f-a145-d752a75ccf58';
}

export async function ensureFirebaseAdmin() {
  if (_initialized) return { adminDb: _adminDb, adminAuth: _adminAuth, admin };

  console.log('[Firebase Admin] 🔧 Inicializando SDK...');
  
  let credential: any;
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try { credential = admin.credential.applicationDefault(); } catch (e) { console.error(e); }
  }
  if (!credential && process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      let rawJson = process.env.FIREBASE_SERVICE_ACCOUNT.trim();
      const parsed = JSON.parse(rawJson);
      credential = admin.credential.cert(parsed);
    } catch (e) { console.error(e); }
  }

  const app = admin.apps.length ? admin.apps[0] : admin.initializeApp({ credential, projectId: configProjectId });
  
  _adminDb = firestoreDatabaseId && firestoreDatabaseId !== '(default)'
    ? getFirestore(app, firestoreDatabaseId)
    : getFirestore(app);
  _adminAuth = getAuth(app);
  _initialized = true;
  
  console.log('[Firebase Admin] ✅ SDK Inicializado');
  return { adminDb: _adminDb, adminAuth: _adminAuth, admin };
}

// Proxies para acesso direto seguro
export const adminDb: any = new Proxy({}, {
  get(_target, prop) {
    if (!_initialized) throw new Error('Firebase Admin não inicializado. Chame ensureFirebaseAdmin() primeiro.');
    return (_adminDb as any)[prop];
  }
});

export const adminAuth: any = new Proxy({}, {
  get(_target, prop) {
    if (!_initialized) throw new Error('Firebase Admin não inicializado. Chame ensureFirebaseAdmin() primeiro.');
    return (_adminAuth as any)[prop];
  }
});

