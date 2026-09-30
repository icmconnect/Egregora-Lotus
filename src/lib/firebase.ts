import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { 
  initializeFirestore,
  memoryLocalCache,
  doc, 
  getDocFromServer, 
  setDoc, 
  updateDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import config from '../../firebase-applet-config.json';

const firebaseConfig = {
  projectId: config.projectId,
  appId: config.appId,
  apiKey: config.apiKey,
  authDomain: config.authDomain,
  storageBucket: config.storageBucket,
  messagingSenderId: config.messagingSenderId,
  measurementId: config.measurementId,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence)
  .then(() => console.log('[Auth] Persistência local ativa'))
  .catch(err => console.error('[Auth] Erro na persistência:', err));

export const db = config.firestoreDatabaseId 
  ? initializeFirestore(app, { localCache: memoryLocalCache() }, config.firestoreDatabaseId)
  : initializeFirestore(app, { localCache: memoryLocalCache() });

console.log('[DEBUG DB] databaseId usado:', (db as any)._databaseId?.database || '(default)');
console.log('[DEBUG DB] config.firestoreDatabaseId:', config.firestoreDatabaseId);
console.log('[DEBUG DB] app name:', db.app.name);

const provider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    // Save/update user in users collection
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDocFromServer(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: user.email,
        displayName: user.displayName,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      }, { merge: true }); // <--- CORREÇÃO CRÍTICA AQUI
    } else {
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp(),
      });
    }
    return user;
  } catch (error) {
    console.error("Error logging in", error);
    throw error;
  }
};

// Login anônimo removido

export const registerWithEmail = async (email: string, password: string, name: string) => {
  if (password.length < 6) {
    const err: any = new Error("Password should be at least 6 characters");
    err.code = "auth/weak-password";
    throw err;
  }
  const cleanEmail = email.trim().toLowerCase();
  const displayName = name.trim() || cleanEmail.split('@')[0];

  try {
    const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const user = result.user;
    await updateProfile(user, { displayName });
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email || cleanEmail,
      displayName,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    }, { merge: true }); // <--- CORREÇÃO CRÍTICA AQUI
    return user;
  } catch (error: any) {
    console.error("Erro ao registrar com e-mail via Firebase Auth:", error);
    throw error;
  }
};

export const loginWithEmail = async (email: string, password: string) => {
  if (password.length < 6) {
    const err: any = new Error("Password should be at least 6 characters");
    err.code = "auth/weak-password";
    throw err;
  }
  const cleanEmail = email.trim().toLowerCase();

  try {
    const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const user = result.user;
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDocFromServer(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: user.email || cleanEmail,
        displayName: user.displayName || cleanEmail.split('@')[0],
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      }, { merge: true }); // <--- CORREÇÃO CRÍTICA AQUI
    } else {
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp(),
      });
    }
    return user;
  } catch (error: any) {
    console.error("Erro ao fazer login com e-mail via Firebase Auth:", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    localStorage.removeItem('quantum_guest_session');
    localStorage.removeItem('quantum_guest_uid');
    sessionStorage.removeItem('egregora_welcome_guide_seen');
    window.dispatchEvent(new Event('quantum_guest_login'));
    await signOut(auth);
  } catch (error) {
    console.error("Error logging out", error);
    localStorage.removeItem('quantum_guest_session');
    localStorage.removeItem('quantum_guest_uid');
    sessionStorage.removeItem('egregora_welcome_guide_seen');
    window.dispatchEvent(new Event('quantum_guest_login'));
    throw error;
  }
};

export const resetPassword = async (email: string) => {
  try {
    const response = await fetch('/api/auth/send-reset-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (!response.ok) {
      throw new Error("Erro ao solicitar redefinição de senha.");
    }
  } catch (error) {
    console.error("Erro ao solicitar redefinição de senha:", error);
    throw error;
  }
};