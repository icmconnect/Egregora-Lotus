import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppState, CheckIn, Persona, TimelineEvent, UserProfileData, UserPlan, TeamMember, EchoTest, EchoTestLog, OracleMessage, LifeWheelData } from '../types';
import { auth, db, logout } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, onSnapshot, updateDoc, limit } from 'firebase/firestore';

// Bypass do SDK do Firebase — leitura direta via REST API
async function readUserDocViaRest(uid: string, idToken: string): Promise<{ exists: boolean; data: any }> {
  const projectId = 'gen-lang-client-0688119312';
  const dbId = 'ai-studio-egregoralotuside-53303b3a-588b-433f-a145-d752a75ccf58';
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/users/${uid}`;
  
  const r = await fetch(url, { headers: { Authorization: `Bearer ${idToken}` } });
  
  if (r.status === 404) return { exists: false, data: null };
  if (!r.ok) throw new Error(`REST Firestore error: ${r.status}`);
  
  const json = await r.json();
  const fields = json.fields || {};
  const data: any = {};
  for (const [key, value] of Object.entries(fields)) {
    const v: any = value;
    if ('stringValue' in v) data[key] = v.stringValue;
    else if ('integerValue' in v) data[key] = Number(v.integerValue);
    else if ('doubleValue' in v) data[key] = v.doubleValue;
    else if ('booleanValue' in v) data[key] = v.booleanValue;
    else if ('nullValue' in v) data[key] = null;
    else if ('timestampValue' in v) data[key] = v.timestampValue;
    else if ('arrayValue' in v) data[key] = (v.arrayValue.values || []).map((x: any) => x.stringValue || x.integerValue || x.booleanValue);
    else if ('mapValue' in v) data[key] = v.mapValue.fields;
    else data[key] = v;
  }
  return { exists: true, data };
}

export type AccessStatus = 'loading' | 'active' | 'blocked' | 'expired' | 'no-user';

export const isUserAdmin = (data: any) => {
  return data?.role === 'admin' || data?.isAdmin === true;
};

export const ADMIN_EMAILS = ['gustavomacedo.consultor@gmail.com', 'nataliacontilo@gmail.com'];
export const isAdminEmail = (email?: string | null) => !!email && ADMIN_EMAILS.includes(email.toLowerCase());

export const PLAN_LIMITS: Record<UserPlan, number> = {
  'Plano Básico': 2,
  'Plano Intermediário': 5,
  'Plano Avançado': 10,
  'visitante': 0,
};

interface AppContextProps {
  state: AppState;
  updatePersonaA: (persona: Partial<Persona>) => void;
  updatePersonaB: (persona: Partial<Persona>) => void;
  addCheckIn: (checkIn: Omit<CheckIn, 'id' | 'coherence'>) => void;
  addTimelineEvent: (event: Omit<TimelineEvent, 'id'>) => void;
  updateEchoTest: (echoTest: Omit<EchoTest, 'id' | 'createdAt' | 'history'> & Partial<EchoTest>) => Promise<void>;
  updateLifeWheel: (data: Partial<LifeWheelData>) => void;
  recordEchoTestResponse: (status: 'countered' | 'observed' | 'relapsed', notes?: string) => void;
  saveOracleMessages: (messages: OracleMessage[]) => void;
  clearOracleMessages: () => void;
  saveMetacognitionMessages: (messages: OracleMessage[]) => void;
  clearMetacognitionMessages: () => void;
  saveIdentityMessages: (messages: OracleMessage[]) => void;
  clearIdentityMessages: () => void;
  saveIdentityReport: (report: string) => void;
  resetState: () => void;
  user: any;
  loading: boolean;
  accessStatus: AccessStatus;
  userProfile: UserProfileData | null;
  impersonatedUser: UserProfileData | null;
  setImpersonatedUser: (user: UserProfileData | null) => void;
  addTeamMember: (email: string, name?: string, role?: TeamMember['role']) => Promise<{ success: boolean; message: string }>;
  removeTeamMember: (memberId: string) => Promise<void>;
  updateUserProfile: (data: Partial<UserProfileData>) => Promise<void>;
  unlockModule: (moduleNumber: 1 | 2 | 3 | 4) => Promise<void>;
  isMasterAdmin: boolean;
  effectiveUser: any;
  userLevel: 0 | 1 | 2 | 3;
}

const defaultState: AppState = {
  personaA: {
    narrative: '',
    thoughts: '',
    behaviors: '',
    feelings: '',
  },
  personaB: {
    narrative: '',
    thoughts: '',
    behaviors: '',
    feelings: '',
  },
  checkIns: [],
  timeline: [],
  oracleMessages: [],
};

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [accessStatus, setAccessStatus] = useState<AccessStatus>('loading');
  const [isMasterAdmin, setIsMasterAdmin] = useState(false);

  const [impersonatedUser, setImpersonatedUser] = useState<UserProfileData | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);

  // Update lastSeen every 1 minute
  useEffect(() => {
    if (!user?.uid) return;
    const updateLastSeen = async () => {
      try {
        await updateDoc(doc(db, 'users', user.uid), { lastSeen: new Date().toISOString() });
      } catch (e) {
        console.error("Error updating lastSeen:", e);
      }
    };
    updateLastSeen();
    const interval = setInterval(updateLastSeen, 60000); // 1 min
    return () => clearInterval(interval);
  }, [user?.uid]);

  // Authentication and Access Checking
  useEffect(() => {
    const t0 = performance.now();
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[Timing] onAuthStateChanged disparou:', performance.now() - t0, 'ms');
      try {
        if (!firebaseUser) {
          setUser(null);
          setIsMasterAdmin(false);
          setAccessStatus('no-user');
          setLoading(false);
          return;
        }
        
        console.log('[Timing] User logado:', firebaseUser.email, performance.now() - t0, 'ms');
        setUser(firebaseUser);
        const email = firebaseUser.email?.toLowerCase().trim();
        if (!email) {
          setAccessStatus('blocked');
          setLoading(false);
          return;
        }

        // Cache local de accessStatus
        const CACHE_KEY = 'lotus_access_cache';
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed.email === email && parsed.expiresAt > Date.now()) {
              console.log('[Cache] Usando cache local');
              setAccessStatus(parsed.status);
              setLoading(false);
            }
          } catch {}
        }
        
        // Admin bypass
        const adminEmails = [
          'gustavomacedo.consultor@gmail.com',
          'nataliacontilo@gmail.com'
        ];
        if (adminEmails.includes(email)) {
          setIsMasterAdmin(true);
          setAccessStatus('active');
          setLoading(false);
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            email,
            status: 'active',
            expiresAt: Date.now() + 1000 * 60 * 30,
          }));
          return;
        }
        
        // Fetch custom claims if any
        try {
          const tokenResult = await firebaseUser.getIdTokenResult();
          if (tokenResult.claims.admin === true) {
            setIsMasterAdmin(true);
            setAccessStatus('active');
            setLoading(false);
            localStorage.setItem(CACHE_KEY, JSON.stringify({
              email,
              status: 'active',
              expiresAt: Date.now() + 1000 * 60 * 30,
            }));
            return;
          }
        } catch {
          // ignore claims failure
        }

        // Antes da leitura do Firestore
        console.log('[Timing] Iniciando leitura Firestore:', performance.now() - t0, 'ms');

        let userData: any = null;
        let lastError: any = null;

        try {
          const idToken = await firebaseUser.getIdToken();
          const restResult = await readUserDocViaRest(firebaseUser.uid, idToken);
          console.log('[REST] exists:', restResult.exists);
          console.log('[REST] raw data:', restResult.data);
          console.log('[REST] status_assinatura:', restResult.data?.status_assinatura);
          userData = restResult.data;
        } catch (err) {
          lastError = err;
          console.warn('[REST] Falha ao ler user doc:', err);
        }

        if (!userData && !lastError) {
          // Documento realmente não existe — tenta criar (auto-registro)
          const userRef = doc(db, 'users', firebaseUser.uid);
          try {
            await setDoc(userRef, {
              email: email,
              displayName: firebaseUser.displayName || 'Aluno Egrégora Lotus',
              createdAt: new Date().toISOString(),
            }, { merge: true }); // <--- CORREÇÃO CRÍTICA AQUI
            console.log('[AppContext] Usuário criado');
          } catch (err) {
            console.error('[AppContext] Erro ao criar usuário:', err);
          }
          // Re-lê
          const idToken = await firebaseUser.getIdToken();
          const retry = await readUserDocViaRest(userRef.id, idToken);
          if (retry.exists) userData = retry.data;
        } else if (userData) {
          // Documento existe, atualiza APENAS lastLoginAt e lastSeen
          const userRef = doc(db, 'users', firebaseUser.uid);
          const updateData: any = {
            lastLoginAt: new Date().toISOString(),
            lastSeen: new Date().toISOString(),
          };

          if (firebaseUser.email) updateData.email = firebaseUser.email;
          if (firebaseUser.displayName) updateData.displayName = firebaseUser.displayName;

          try {
            await updateDoc(userRef, updateData);
            console.log('[AppContext] lastLoginAt/lastSeen atualizado');
          } catch (err) {
            console.error('[AppContext] Erro ao atualizar lastLoginAt:', err);
          }
        }

        if (!userData) {
          console.warn('[Access] Usuário não encontrado no Firestore');
          setAccessStatus('blocked');
          setLoading(false);
          return;
        }

        const status_assinatura = (userData?.status_assinatura || '').toLowerCase();
        const expiresAt = userData?.expiresAt;

        let statusFinal: AccessStatus = 'blocked';

        // Checar expiração
        if (expiresAt) {
          const expiryDate = typeof expiresAt === 'string'
            ? new Date(expiresAt)
            : expiresAt.toDate?.() || new Date(expiresAt);

          if (expiryDate < new Date()) {
            statusFinal = 'expired';
          } else if (status_assinatura === 'ativo') {
            statusFinal = 'active';
          }
        } else if (status_assinatura === 'ativo') {
          statusFinal = 'active';
        }

        setAccessStatus(statusFinal);
        
        // APÓS definir accessStatus
        console.log('[DEBUG FINAL] accessStatus:', statusFinal);
        console.log('[DEBUG FINAL] loading:', false);
        console.log('[DEBUG FINAL] status_assinatura:', userData?.status_assinatura);
        console.log('[DEBUG FINAL] expiresAt:', userData?.expiresAt);

        localStorage.setItem(CACHE_KEY, JSON.stringify({
          email,
          status: statusFinal,
          expiresAt: Date.now() + 1000 * 60 * 30, // 30 min de cache
        }));
      } catch (err) {
        console.error('[Auth] Erro (não retry):', err);
      } finally {
        setLoading(false);
        console.log('[DEBUG] loading setado para false');
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Determine effective UID to fetch data from
  const activeUid = impersonatedUser ? impersonatedUser.uid : user?.uid;

  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('quantum_shift_state');
    return saved ? JSON.parse(saved) : defaultState;
  });

  // Sync user profile from Firestore `users/{uid}`
  useEffect(() => {
    const targetUid = impersonatedUser ? impersonatedUser.uid : user?.uid;
    if (!targetUid) {
      setUserProfile(null);
      return;
    }

    const userDocRef = doc(db, 'users', targetUid);
    const unsubscribe = onSnapshot(userDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const profile: UserProfileData = {
          uid: targetUid,
          email: data.email || (user?.email ?? ''),
          displayName: data.displayName || (user?.displayName ?? 'Usuário Quântico'),
          phone: data.phone || '',
          plan: data.plan || (targetUid === user?.uid && isMasterAdmin ? 'Plano Avançado' : 'Plano Intermediário'),
          status: data.status || 'Ativo',
          teamMembers: data.teamMembers || [],
          isAnonymous: data.isAnonymous || false,
          lastLoginAt: data.lastLoginAt,
        };
        setUserProfile(profile);
      } else if (user && targetUid === user.uid) {
        // Create initial profile doc in users collection
        const defaultProfile: UserProfileData = {
          uid: user.uid,
          email: user.email || 'visitante@quantico.internal',
          displayName: user.displayName || 'Usuário Quântico',
          phone: '',
          plan: isMasterAdmin ? 'Plano Avançado' : 'Plano Intermediário',
          status: 'Ativo',
          teamMembers: [],
          lastLoginAt: new Date().toISOString(),
          unlockedModule: 1,
        };
        setDoc(userDocRef, defaultProfile, { merge: true }); // Já estava correto
        setUserProfile(defaultProfile);
      }
    });

    return () => unsubscribe();
  }, [user, impersonatedUser, isMasterAdmin]);

  // Sincronização em tempo real de assinatura (Eduzz)
  useEffect(() => {
    if (!user || isMasterAdmin) return;
    
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      const data = snap.data();
      if (!data) return;
      
      const rawStatus = (data.status_assinatura || data.status || '').toLowerCase();
      const blocked = ['suspenso', 'cancelado', 'reembolsado', 'bloqueado'].includes(rawStatus);
      
      if (blocked) {
        setAccessStatus('blocked');
        return;
      }
      
      if (data.expiresAt) {
        const expiryDate = typeof data.expiresAt === 'string' 
          ? new Date(data.expiresAt) 
          : data.expiresAt.toDate?.() || new Date(data.expiresAt);
        if (expiryDate < new Date()) {
          setAccessStatus('expired');
          return;
        }
      }
    });
    
    return () => unsub();
  }, [user, isMasterAdmin]);

  // Record last login date whenever user logs in
  useEffect(() => {
    if (user?.uid) {
      const userDocRef = doc(db, 'users', user.uid);
      const updatePayload: any = {
        lastLoginAt: new Date().toISOString(),
      };
      if (user.email) updatePayload.email = user.email;
      if (user.displayName) updatePayload.displayName = user.displayName;
      
      const phoneVal = (user as any).phone || user.phoneNumber;
      if (phoneVal) updatePayload.phone = phoneVal;

      setDoc(userDocRef, updatePayload, { merge: true }).catch((err) => { // Já estava correto
        console.error("Error updating user last login timestamp:", err);
      });
    }
  }, [user?.uid, user?.email, user?.displayName, (user as any)?.phone, user?.phoneNumber]);

  // Sync state (checkIns, personaA, personaB, timeline) from Firebase `user_data/{activeUid}`
  useEffect(() => {
    if (activeUid) {
      const docRef = doc(db, 'user_data', activeUid);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          setState(docSnap.data() as AppState);
        } else {
          // Default state for this UID
          setState(defaultState);
          if (!impersonatedUser && user) {
            setDoc(docRef, defaultState);
          }
        }
      });
      return () => unsubscribe();
    }
  }, [activeUid, user, impersonatedUser]);

  // Sync to localStorage if not impersonating
  useEffect(() => {
    if (!impersonatedUser) {
      localStorage.setItem('quantum_shift_state', JSON.stringify(state));
    }
  }, [state, impersonatedUser]);

  const saveToFirebase = async (newState: AppState) => {
    const targetUid = impersonatedUser ? impersonatedUser.uid : user?.uid;
    if (targetUid) {
      // Save full app state
      const docRef = doc(db, 'user_data', targetUid);
      await setDoc(docRef, newState, { merge: true }); // Já estava correto

      // Save summary metrics to the main user profile
      const recentCheckIns = newState.checkIns.slice(-7);
      const avgCoherence = recentCheckIns.length > 0 
        ? Math.round(recentCheckIns.reduce((acc, curr) => acc + curr.coherence, 0) / recentCheckIns.length)
        : 0;

      const userProfileRef = doc(db, 'users', targetUid);
      await updateDoc(userProfileRef, {
        totalCheckIns: newState.checkIns.length,
        avgCoherence: avgCoherence,
        hasIdentity: !!newState.personaA.narrative && !!newState.personaB.narrative,
        lastActivityDate: new Date().toISOString()
      }).catch(() => {
        // Ignore if user doc doesn't exist or permissions fail
      });
    }
  };

  const updatePersonaA = (persona: Partial<Persona>) => {
    setState((prev) => {
      const newState = { ...prev, personaA: { ...prev.personaA, ...persona } };
      saveToFirebase(newState);
      return newState;
    });
  };

  const updatePersonaB = (persona: Partial<Persona>) => {
    setState((prev) => {
      const newState = { ...prev, personaB: { ...prev.personaB, ...persona } };
      saveToFirebase(newState);
      return newState;
    });
  };

  const addCheckIn = (checkIn: Omit<CheckIn, 'id' | 'coherence'>) => {
    const id = crypto.randomUUID();
    const coherence = Math.round(((checkIn.scoreP + checkIn.scoreC + checkIn.scoreS) / 30) * 100);
    
    setState((prev) => {
      const newState = { ...prev, checkIns: [...prev.checkIns, { ...checkIn, id, coherence }] };
      saveToFirebase(newState);
      return newState;
    });
  };

  const addTimelineEvent = (event: Omit<TimelineEvent, 'id'>) => {
    const id = crypto.randomUUID();
    setState((prev) => {
      const newState = { ...prev, timeline: [{ ...event, id }, ...prev.timeline] };
      saveToFirebase(newState);
      return newState;
    });
  };

  const updateEchoTest = async (echoTestData: Omit<EchoTest, 'id' | 'createdAt' | 'history'> & Partial<EchoTest>) => {
    const newEchoTest: EchoTest = {
      id: echoTestData.id || crypto.randomUUID(),
      createdAt: echoTestData.createdAt || new Date().toISOString(),
      egoResistancePattern: echoTestData.egoResistancePattern,
      counterAttackCommand: echoTestData.counterAttackCommand,
      scheduledTimes: echoTestData.scheduledTimes || ['09:00', '14:00', '20:00'],
      active: echoTestData.active !== undefined ? echoTestData.active : true,
      history: echoTestData.history || state.latestEchoTest?.history || [],
      lastNotifiedAt: echoTestData.lastNotifiedAt || state.latestEchoTest?.lastNotifiedAt,
    };

    const newState = { ...state, latestEchoTest: newEchoTest };
    setState(newState);
    await saveToFirebase(newState);
  };

  const recordEchoTestResponse = (status: 'countered' | 'observed' | 'relapsed', notes?: string) => {
    if (!state.latestEchoTest) return;

    const log: EchoTestLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      status,
      notes,
    };

    const updatedEchoTest: EchoTest = {
      ...state.latestEchoTest,
      history: [log, ...(state.latestEchoTest.history || [])],
    };

    setState((prev) => {
      const newState = { ...prev, latestEchoTest: updatedEchoTest };
      saveToFirebase(newState);
      return newState;
    });
  };

  const updateLifeWheel = (data: Partial<LifeWheelData>) => {
    setState((prev) => {
      const newState = {
        ...prev,
        lifeWheel: {
          ...prev.lifeWheel,
          ...data
        } as LifeWheelData
      };
      saveToFirebase(newState);
      return newState;
    });
  };

  const saveOracleMessages = (messages: OracleMessage[]) => {
    setState((prev) => {
      const newState = { ...prev, oracleMessages: messages };
      saveToFirebase(newState);
      return newState;
    });
  };

  const clearOracleMessages = () => {
    setState((prev) => {
      const newState = { ...prev, oracleMessages: [] };
      saveToFirebase(newState);
      return newState;
    });
  };

  const saveMetacognitionMessages = (messages: OracleMessage[]) => {
    setState((prev) => {
      const newState = { ...prev, metacognitionMessages: messages };
      saveToFirebase(newState);
      return newState;
    });
  };

  const clearMetacognitionMessages = () => {
    setState((prev) => {
      const newState = { ...prev, metacognitionMessages: [] };
      saveToFirebase(newState);
      return newState;
    });
  };

  const saveIdentityMessages = (messages: OracleMessage[]) => {
    setState((prev) => {
      const newState = { ...prev, identityMessages: messages };
      saveToFirebase(newState);
      return newState;
    });
  };

  const clearIdentityMessages = () => {
    setState((prev) => {
      const newState = { ...prev, identityMessages: [] };
      saveToFirebase(newState);
      return newState;
    });
  };

  const saveIdentityReport = (report: string) => {
    setState((prev) => {
      const newState = { ...prev, identityReport: report };
      saveToFirebase(newState);
      return newState;
    });
  };

  const resetState = () => {
    if (confirm('Tem certeza que deseja apagar todos os dados e recomeçar o processo?')) {
      setState(defaultState);
      localStorage.removeItem('quantum_shift_state');
      if (activeUid) {
        setDoc(doc(db, 'user_data', activeUid), defaultState);
      }
    }
  };

  const updateUserProfile = async (data: Partial<UserProfileData>) => {
    const targetUid = impersonatedUser ? impersonatedUser.uid : user?.uid;
    if (!targetUid) return;
    const userDocRef = doc(db, 'users', targetUid);
    await updateDoc(userDocRef, data);
  };

  const unlockModule = async (moduleNumber: 1 | 2 | 3 | 4) => {
    if (!userProfile) return;
    const currentMax = userProfile.unlockedModule || 1;
    const next = Math.max(currentMax, moduleNumber) as 1 | 2 | 3 | 4;
    if (next > currentMax) {
      await updateUserProfile({ unlockedModule: next });
      setUserProfile(prev => prev ? { ...prev, unlockedModule: next } : prev);
    }
  };

  const addTeamMember = async (email: string, name?: string, role: TeamMember['role'] = 'Auxiliar'): Promise<{ success: boolean; message: string }> => {
    if (!userProfile) return { success: false, message: 'Perfil de usuário não encontrado.' };

    const currentPlan = userProfile.plan || 'Plano Básico';
    const maxMembers = PLAN_LIMITS[currentPlan] || 2;
    const currentMembers = userProfile.teamMembers || [];

    if (currentMembers.length >= maxMembers) {
      return {
        success: false,
        message: `Limite de membros atingido para o seu plano (${currentPlan}: máx. ${maxMembers} membros). Faça upgrade de plano para adicionar mais auxiliares.`,
      };
    }

    const newMember: TeamMember = {
      id: crypto.randomUUID(),
      email: email.trim().toLowerCase(),
      name: name?.trim() || email.split('@')[0],
      role,
      addedAt: new Date().toISOString(),
    };

    const updatedMembers = [...currentMembers, newMember];
    await updateUserProfile({ teamMembers: updatedMembers });

    return {
      success: true,
      message: `Membro ${newMember.email} convidado com sucesso!`,
    };
  };

  const removeTeamMember = async (memberId: string) => {
    if (!userProfile) return;
    const currentMembers = userProfile.teamMembers || [];
    const updatedMembers = currentMembers.filter(m => m.id !== memberId);
    await updateUserProfile({ teamMembers: updatedMembers });
  };

  const effectiveUser = impersonatedUser ? {
    uid: impersonatedUser.uid,
    email: impersonatedUser.email,
    displayName: impersonatedUser.displayName,
    isImpersonated: true,
  } : user;

  const calculateLevel = (): 0 | 1 | 2 | 3 => {
    const checkInsCount = state.checkIns.length;
    const recent = state.checkIns.slice(-7);
    const avgCoherence = recent.length > 0 
      ? Math.round(recent.reduce((acc, curr) => acc + curr.coherence, 0) / recent.length)
      : 0;

    if (checkInsCount >= 14 && avgCoherence >= 80) return 3;
    if (checkInsCount >= 7 && avgCoherence >= 70) return 2;
    if (checkInsCount >= 3 && avgCoherence >= 50) return 1;
    return 0;
  };

  const userLevel = calculateLevel();

  const effectiveUserProfile = userProfile ? {
    ...userProfile,
    unlockedModule: 4
  } as UserProfileData : userProfile;

  return (
    <AppContext.Provider 
      value={{ 
        state, 
        updatePersonaA, 
        updatePersonaB, 
        addCheckIn, 
        addTimelineEvent, 
        updateEchoTest,
        updateLifeWheel,
        recordEchoTestResponse,
        saveOracleMessages,
        clearOracleMessages,
        saveMetacognitionMessages,
        clearMetacognitionMessages,
        saveIdentityMessages,
        clearIdentityMessages,
        saveIdentityReport,
        resetState, 
        user, 
        loading,
        accessStatus, 
        userProfile: effectiveUserProfile, 
        impersonatedUser, 
        setImpersonatedUser, 
        addTeamMember, 
        removeTeamMember, 
        updateUserProfile,
        unlockModule,
        isMasterAdmin,
        effectiveUser,
        userLevel,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};