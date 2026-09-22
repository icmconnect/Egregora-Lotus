import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteField, 
  onSnapshot, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from './firebase';

const COVERS_STORAGE_KEY = 'quantum_video_covers';
const CONFIG_COLLECTION = 'app_config';
const COVERS_DOC_ID = 'video_covers';

/**
 * Reads local cached video covers synchronously.
 */
export function getCachedVideoCovers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(COVERS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Erro ao ler cache local de capas:', err);
  }
  return {};
}

/**
 * Saves video covers to local cache.
 */
function setCachedVideoCovers(covers: Record<string, string>): void {
  try {
    localStorage.setItem(COVERS_STORAGE_KEY, JSON.stringify(covers));
  } catch (err) {
    console.warn('Erro ao salvar cache local de capas:', err);
  }
}

/**
 * Filters out metadata fields like updatedAt, updatedBy from the document data.
 */
function extractCoversMap(data: Record<string, any> | undefined): Record<string, string> {
  if (!data) return {};
  const covers: Record<string, string> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string' && key !== 'updatedBy') {
      covers[key] = value;
    }
  }
  return covers;
}

/**
 * Real-time listener for video covers from Firestore.
 * Automatically updates localStorage cache and triggers callback.
 * 
 * @param onUpdate Callback called whenever covers change (including initial cache hit)
 * @returns Unsubscribe function
 */
export function subscribeVideoCovers(onUpdate: (covers: Record<string, string>) => void): () => void {
  // Immediately dispatch cached covers so UI doesn't flicker or wait for network
  const initialCache = getCachedVideoCovers();
  if (Object.keys(initialCache).length > 0) {
    onUpdate(initialCache);
  }

  const coversDocRef = doc(db, CONFIG_COLLECTION, COVERS_DOC_ID);

  const unsubscribe = onSnapshot(
    coversDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const firestoreCovers = extractCoversMap(snapshot.data());
        // Merge with cache if any, prioritizing Firestore data
        const merged = { ...getCachedVideoCovers(), ...firestoreCovers };
        setCachedVideoCovers(merged);
        onUpdate(merged);
      } else {
        // Document does not exist yet in Firestore, deliver cached or empty
        onUpdate(getCachedVideoCovers());
      }
    },
    (error) => {
      console.warn('Aviso: Não foi possível sincronizar capas com Firestore (usando cache local):', error.message);
      onUpdate(getCachedVideoCovers());
    }
  );

  return unsubscribe;
}

/**
 * One-time fetch of video covers from Firestore with cache fallback.
 */
export async function getVideoCovers(): Promise<Record<string, string>> {
  try {
    const coversDocRef = doc(db, CONFIG_COLLECTION, COVERS_DOC_ID);
    const snapshot = await getDoc(coversDocRef);
    if (snapshot.exists()) {
      const covers = extractCoversMap(snapshot.data());
      setCachedVideoCovers(covers);
      return covers;
    }
  } catch (err: any) {
    console.warn('Erro ao buscar capas no Firestore, usando cache:', err?.message);
  }
  return getCachedVideoCovers();
}

/**
 * Updates a specific video cover in Firestore and updates local cache immediately.
 * 
 * @param key Cover identifier (e.g. 'capa-video.jpg', 'capa-aula-1.jpg', 'capa-aula-m2-1.jpg')
 * @param url Full or relative image URL
 */
export async function updateVideoCover(key: string, url: string): Promise<void> {
  const cleanKey = key.trim();
  if (!cleanKey) throw new Error('Chave de capa inválida.');

  // 1. Update local cache immediately (optimistic UI)
  const current = getCachedVideoCovers();
  current[cleanKey] = url;
  if (cleanKey === 'global') {
    current['capa-video.jpg'] = url;
  }
  setCachedVideoCovers(current);

  // 2. Persist to Firestore doc app_config/video_covers
  const coversDocRef = doc(db, CONFIG_COLLECTION, COVERS_DOC_ID);
  const payload: Record<string, any> = {
    [cleanKey]: url,
    updatedAt: serverTimestamp(),
    updatedBy: auth.currentUser?.uid || 'admin'
  };

  if (cleanKey === 'global') {
    payload['capa-video.jpg'] = url;
  }

  await setDoc(coversDocRef, payload, { merge: true });
}

/**
 * Removes a specific video cover from Firestore and clears it from local cache.
 */
export async function removeVideoCover(key: string): Promise<void> {
  const cleanKey = key.trim();
  if (!cleanKey) return;

  // 1. Remove from local cache
  const current = getCachedVideoCovers();
  delete current[cleanKey];
  setCachedVideoCovers(current);

  // 2. Remove field from Firestore
  try {
    const coversDocRef = doc(db, CONFIG_COLLECTION, COVERS_DOC_ID);
    await updateDoc(coversDocRef, {
      [cleanKey]: deleteField(),
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser?.uid || 'admin'
    });
  } catch (err) {
    console.warn('Erro ao remover campo de capa no Firestore:', err);
  }
}
