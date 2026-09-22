import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

console.log('[Firebase Admin] 🔧 Iniciando...');
console.log('[Firebase Admin] apps.length:', admin.apps.length);
console.log('[Firebase Admin] FIREBASE_SERVICE_ACCOUNT env presente?', !!process.env.FIREBASE_SERVICE_ACCOUNT);

let app: admin.app.App;

if (!admin.apps.length) {
  let credential;

  // 1. PRIORIDADE: env var com JSON completo
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      console.log('[Firebase Admin] ✅ Parseando FIREBASE_SERVICE_ACCOUNT');
      credential = admin.credential.cert(parsed);
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro ao parsear FIREBASE_SERVICE_ACCOUNT:', e);
    }
  }

  // 2. Secret File do Render
  if (!credential) {
    const secretPath = '/etc/secrets/firebase-key.json';
    try {
      if (fs.existsSync(secretPath)) {
        console.log('[Firebase Admin] ✅ Usando Secret File');
        credential = admin.credential.cert(JSON.parse(fs.readFileSync(secretPath, 'utf8')));
      }
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro no Secret File:', e);
    }
  }

  // 3. Arquivo local (dev)
  if (!credential) {
    const localPath = path.join(process.cwd(), 'serviceAccountKey.json');
    try {
      if (fs.existsSync(localPath)) {
        console.log('[Firebase Admin] ✅ Usando arquivo local');
        credential = admin.credential.cert(JSON.parse(fs.readFileSync(localPath, 'utf8')));
      }
    } catch (e) {
      console.error('[Firebase Admin] ❌ Erro no arquivo local:', e);
    }
  }

  if (!credential) {
    console.error('[Firebase Admin] ⚠️ NENHUMA CREDENCIAL ENCONTRADA');
    app = admin.initializeApp({ projectId: 'gen-lang-client-0688119312' });
  } else {
    app = admin.initializeApp({ credential });
    console.log('[Firebase Admin] ✅ Inicializado com sucesso');
  }
} else {
  app = admin.apps[0]!;
}

export const adminDb = getFirestore(app);
export const adminAuth = getAuth(app);
export { admin };
