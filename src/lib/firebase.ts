import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  updateProfile
} from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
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
export const db = config.firestoreDatabaseId 
  ? getFirestore(app, config.firestoreDatabaseId) 
  : getFirestore(app);

const provider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    // Save/update user in users collection
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email,
      displayName: user.displayName,
      lastLoginAt: serverTimestamp()
    }, { merge: true });
    return user;
  } catch (error) {
    console.error("Error logging in", error);
    throw error;
  }
};

export const loginAnonymously = async (name: string, phoneNumber?: string) => {
  const cleanPhone = phoneNumber ? phoneNumber.trim() : '';
  const displayName = name.trim() || (cleanPhone ? `Usuário (${cleanPhone})` : 'Visitante Quântico');
  const userEmail = cleanPhone ? `${cleanPhone.replace(/\D/g, '')}@telefone.internal` : 'visitante@quantico.internal';

  try {
    const result = await signInAnonymously(auth);
    const user = result.user;
    await updateProfile(user, { displayName });
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email || userEmail,
      displayName,
      phone: cleanPhone,
      isAnonymous: true,
      plan: 'visitante',
      status: 'active',
      lastLoginAt: serverTimestamp()
    }, { merge: true });
    return user;
  } catch (error: any) {
    console.error("Erro na autenticação anônima:", error);
    throw error;
  }
};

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
      lastLoginAt: serverTimestamp()
    }, { merge: true });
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
    await setDoc(doc(db, 'users', user.uid), {
      email: user.email || cleanEmail,
      displayName: user.displayName || cleanEmail.split('@')[0],
      lastLoginAt: serverTimestamp()
    }, { merge: true });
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
