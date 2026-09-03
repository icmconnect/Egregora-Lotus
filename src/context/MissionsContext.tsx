import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAppContext } from './AppContext';
import { Mission } from '../types';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface MissionsContextType {
  missions: Mission[];
  completeMission: (id: string) => void;
  resetDailyMissions: () => void;
}

const MissionsContext = createContext<MissionsContextType>({
  missions: [],
  completeMission: () => {},
  resetDailyMissions: () => {},
});

export const useMissions = () => useContext(MissionsContext);

export const MissionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { addCheckIn, effectiveUser } = useAppContext();
  const [missions, setMissions] = useState<Mission[]>([]);

  const userKey = effectiveUser?.uid || 'guest';
  const todayKey = new Date().toISOString().slice(0, 10);
  const storageKey = `missions_${userKey}_${todayKey}`;

  const createInitialMissions = (): Mission[] => {
    const fixed = [
      { id: 'meditar_0', title: 'Meditar 10 min', description: 'Acesse a meditação do dia', xpReward: 15, completed: false },
      { id: 'checkin_1', title: 'Fazer Check-in P+C+S', description: 'Registre seus pensamentos, comportamentos e sentimentos', xpReward: 20, completed: false },
      { id: 'gratidao_2', title: 'Escrever 3 gratidões', description: 'No campo de gratidão do check-in', xpReward: 10, completed: false },
    ];
    const extra = [
      { id: 'ressignificar_3', title: 'Ressignificar uma memória', description: 'Vá até a Timeline e transforme um evento', xpReward: 25, completed: false },
      { id: 'afirmacao_4', title: 'Repetir afirmação 10x', description: 'Escolha uma frase da Persona B', xpReward: 10, completed: false },
      { id: 'acao_5', title: 'Agir como Persona B', description: 'Realize uma ação alinhada com seu eu quântico', xpReward: 30, completed: false },
    ];
    const randomExtra = extra.sort(() => 0.5 - Math.random()).slice(0, 2);
    return [...fixed, ...randomExtra];
  };

  useEffect(() => {
    // Clear legacy global un-scoped keys from localStorage if present
    const oldGlobalKey = `missions_${new Date().toDateString()}`;
    if (localStorage.getItem(oldGlobalKey)) {
      localStorage.removeItem(oldGlobalKey);
    }

    let isMounted = true;

    const loadMissions = async () => {
      // 1. Check user-scoped localStorage
      const localStored = localStorage.getItem(storageKey);
      if (localStored) {
        try {
          const parsed = JSON.parse(localStored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (isMounted) setMissions(parsed);
            return;
          }
        } catch (e) {
          console.warn("Failed to parse local missions", e);
        }
      }

      // 2. Try Firestore if user is logged in / active
      if (userKey && userKey !== 'guest') {
        try {
          const docRef = doc(db, 'user_missions', `${userKey}_${todayKey}`);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists() && docSnap.data()?.missions) {
            const fsMissions = docSnap.data().missions;
            if (Array.isArray(fsMissions) && fsMissions.length > 0) {
              if (isMounted) setMissions(fsMissions);
              localStorage.setItem(storageKey, JSON.stringify(fsMissions));
              return;
            }
          }
        } catch (err) {
          console.warn("Error reading missions from Firestore:", err);
        }
      }

      // 3. Fallback: generate fresh uncompleted daily missions for this user
      const freshMissions = createInitialMissions();
      if (isMounted) setMissions(freshMissions);
      localStorage.setItem(storageKey, JSON.stringify(freshMissions));

      if (userKey && userKey !== 'guest') {
        setDoc(doc(db, 'user_missions', `${userKey}_${todayKey}`), {
          userId: userKey,
          date: todayKey,
          missions: freshMissions,
          updatedAt: new Date().toISOString()
        }, { merge: true }).catch(() => {});
      }
    };

    loadMissions();

    return () => {
      isMounted = false;
    };
  }, [userKey, todayKey, storageKey]);

  const completeMission = (id: string) => {
    const mission = missions.find(m => m.id === id);
    if (!mission) return;

    const isCompleting = !mission.completed;
    const updated = missions.map(m => m.id === id ? { ...m, completed: isCompleting } : m);

    setMissions(updated);

    if (isCompleting) {
      addCheckIn({
        date: new Date().toISOString(),
        scoreP: 10,
        scoreC: 10,
        scoreS: 10,
        gratitude: `Missão concluída: ${mission.title}`,
        intentions: 'Ganho de frequência por missão',
        decision: 'Continue evoluindo',
      });
    }

    localStorage.setItem(storageKey, JSON.stringify(updated));

    if (userKey && userKey !== 'guest') {
      setDoc(doc(db, 'user_missions', `${userKey}_${todayKey}`), {
        userId: userKey,
        date: todayKey,
        missions: updated,
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch(e => console.warn("Error saving mission state:", e));
    }
  };

  const resetDailyMissions = () => {
    localStorage.removeItem(storageKey);
    const freshMissions = createInitialMissions();
    setMissions(freshMissions);
    localStorage.setItem(storageKey, JSON.stringify(freshMissions));

    if (userKey && userKey !== 'guest') {
      setDoc(doc(db, 'user_missions', `${userKey}_${todayKey}`), {
        userId: userKey,
        date: todayKey,
        missions: freshMissions,
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch(() => {});
    }
  };

  return (
    <MissionsContext.Provider value={{ missions, completeMission, resetDailyMissions }}>
      {children}
    </MissionsContext.Provider>
  );
};
