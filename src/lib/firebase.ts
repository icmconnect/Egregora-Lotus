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
      lastLoginAt: serverTimestamp()
    }, { merge: true });
    return user;
  } catch (error) {
    console.warn("Firebase signInAnonymously disabled or restricted, trying seamless email fallback:", error);
    
    // Fallback: Create a seamless email/password account under the hood
    const randomId = Math.random().toString(36).substring(2, 10);
    const fallbackEmail = cleanPhone 
      ? `${cleanPhone.replace(/\D/g, '')}.${Date.now()}@telefone.internal`
      : `visitante.${Date.now()}.${randomId}@campoquantico.internal`;
    const fallbackPassword = `Guest.${randomId}.${Date.now()}`;
    
    try {
      const result = await createUserWithEmailAndPassword(auth, fallbackEmail, fallbackPassword);
      const user = result.user;
      await updateProfile(user, { displayName });
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email || userEmail,
        displayName,
        phone: cleanPhone,
        isAnonymous: true,
        isEmailFallbackGuest: true,
        lastLoginAt: serverTimestamp()
      }, { merge: true });
      return user;
    } catch (fallbackError) {
      console.warn("Firebase email fallback also restricted by Firebase config policy, using local session:", fallbackError);
      
      const guestUid = localStorage.getItem('quantum_guest_uid') || `guest_${Date.now()}_${randomId}`;
      localStorage.setItem('quantum_guest_uid', guestUid);
      
      const guestUserData = {
        uid: guestUid,
        email: userEmail,
        displayName,
        phone: cleanPhone,
        isAnonymous: true,
        lastLoginAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, 'users', guestUid), guestUserData, { merge: true });
      } catch (fErr) {
        console.error("Firestore write for guest fallback:", fErr);
      }

      localStorage.setItem('quantum_guest_session', JSON.stringify(guestUserData));
      window.dispatchEvent(new Event('quantum_guest_login'));

      return guestUserData as any;
    }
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
    console.warn("Error creating user with email via Firebase Auth:", error);
    if (error.code === 'auth/weak-password' || error.code === 'auth/email-already-in-use') {
      throw error;
    }

    // Fallback if email/password auth is restricted by Firebase config policy
    const localUid = `email_user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const userData = {
      uid: localUid,
      email: cleanEmail,
      displayName,
      isEmailUser: true,
      lastLoginAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'users', localUid), userData, { merge: true });
    } catch (fErr) {
      console.error("Firestore write for local email registration:", fErr);
    }

    localStorage.setItem('quantum_guest_session', JSON.stringify(userData));
    window.dispatchEvent(new Event('quantum_guest_login'));
    return userData as any;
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
    console.warn("Error logging in with email via Firebase Auth:", error);
    if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential' || error.code === 'auth/weak-password') {
      throw error;
    }

    // Fallback if email/password auth is restricted by Firebase config policy
    const localUid = `email_user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const userData = {
      uid: localUid,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0],
      isEmailUser: true,
      lastLoginAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'users', localUid), userData, { merge: true });
    } catch (fErr) {
      console.error("Firestore write for local email login:", fErr);
    }

    localStorage.setItem('quantum_guest_session', JSON.stringify(userData));
    window.dispatchEvent(new Event('quantum_guest_login'));
    return userData as any;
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
