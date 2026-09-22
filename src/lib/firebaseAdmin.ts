import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

let app: admin.app.App;

if (!admin.apps.length) {
  let credential;

  // 1. Tentar Secret File do Render
  const secretPath = '/etc/secrets/firebase-key.json';
  if (fs.existsSync(secretPath)) {
    console.log('[Firebase Admin] Usando Secret File do Render');
    credential = admin.credential.cert(JSON.parse(fs.readFileSync(secretPath, 'utf8')));
  }
  // 2. Tentar variável de ambiente JSON
  else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    console.log('[Firebase Admin] Usando FIREBASE_SERVICE_ACCOUNT do .env');
    try {
      credential = admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
    } catch (e) {
      console.error('[Firebase Admin] Erro ao parsear FIREBASE_SERVICE_ACCOUNT:', e);
    }
  }
  // 3. Tentar arquivo local (dev)
  else {
    const localPath = path.join(process.cwd(), 'serviceAccountKey.json');
    if (fs.existsSync(localPath)) {
      console.log('[Firebase Admin] Usando serviceAccountKey.json local');
      credential = admin.credential.cert(JSON.parse(fs.readFileSync(localPath, 'utf8')));
    }
  }

  if (!credential) {
    console.error('[Firebase Admin] ⚠️ Nenhuma credencial encontrada!');
    console.error('[Firebase Admin] Configure o Secret File no Render ou a env FIREBASE_SERVICE_ACCOUNT');
    // Não lançar erro — deixar o app iniciar mesmo sem Admin SDK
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
