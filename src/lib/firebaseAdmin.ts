import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

let app: admin.app.App;

if (!admin.apps.length) {
  let credential;
  
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    credential = admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  } else {
    const serviceAccountPath = path.join(process.cwd(), 'serviceAccountKey.json');
    if (fs.existsSync(serviceAccountPath)) {
      credential = admin.credential.cert(JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8')));
    } else {
      console.error('⚠️ FIREBASE_SERVICE_ACCOUNT não encontrado!');
      throw new Error('Firebase Admin credenciais ausentes.');
    }
  }

  app = admin.initializeApp({ credential });
} else {
  app = admin.apps[0]!;
}

export const adminDb = getFirestore(app);
export const adminAuth = getAuth(app);
export { admin };
