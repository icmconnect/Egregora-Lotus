import { adminDb } from '../src/lib/firebaseAdmin';

async function migrate() {
  const usersRef = adminDb.collection('users');
  const snapshot = await usersRef.get();
  const batch = adminDb.batch();
  let count = 0;

  for (const doc of snapshot.docs) {
    const data = doc.data();
    if (!data.status_assinatura) {
      batch.update(doc.ref, {
        status_assinatura: 'ativo',
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      });
      count++;
    }
    if (count === 500) break;
  }
  
  if (count > 0) {
    await batch.commit();
    console.log(`Migrados ${count} usuários.`);
  } else {
    console.log('Nenhum usuário para migrar.');
  }
}

migrate().catch(console.error);
