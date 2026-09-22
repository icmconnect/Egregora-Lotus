import re

with open('src/pages/Admin.tsx', 'r') as f:
    content = f.read()

# 1. Update the type
content = content.replace(
    "useState<'users' | 'broadcast' | 'inactivity' | 'covers'>(",
    "useState<'users' | 'broadcast' | 'inactivity' | 'covers' | 'spotify'>("
)

# 2. Insert state and handlers before useEffect
states = """  const [spotifyMeditations, setSpotifyMeditations] = useState<any[]>([]);
  const [spotifyForm, setSpotifyForm] = useState({ title: '', description: '', cover: '', embedUrl: '' });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'app_config', 'spotify_meditations'), (snap) => {
      if (snap.exists()) {
        setSpotifyMeditations(snap.data().items || []);
      }
    });
    return () => unsub();
  }, []);

  const handleAddSpotifyMeditation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spotifyForm.title || !spotifyForm.embedUrl) return;
    
    const med = {
      id: crypto.randomUUID(),
      ...spotifyForm
    };
    
    try {
      await setDoc(doc(db, 'app_config', 'spotify_meditations'), {
        items: arrayUnion(med)
      }, { merge: true });
      setSpotifyForm({ title: '', description: '', cover: '', embedUrl: '' });
      alert('Meditação adicionada com sucesso!');
    } catch (error) {
      console.error('Error adding meditation:', error);
      alert('Erro ao adicionar meditação.');
    }
  };

  const handleRemoveSpotifyMeditation = async (med: any) => {
    if (!confirm('Tem certeza que deseja remover esta meditação?')) return;
    try {
      await setDoc(doc(db, 'app_config', 'spotify_meditations'), {
        items: arrayRemove(med)
      }, { merge: true });
    } catch (error) {
      console.error('Error removing meditation:', error);
    }
  };

"""

# find the first useEffect and insert our block before it
content = content.replace("  useEffect(() => {\n    if (userProfile && !loading) {", states + "  useEffect(() => {\n    if (userProfile && !loading) {")

# 3. Add arrayUnion, arrayRemove, setDoc to firebase/firestore import
if "setDoc" not in content:
    content = content.replace("import { arrayUnion, arrayRemove, collection", "import { setDoc, arrayUnion, arrayRemove, collection")

with open('src/pages/Admin.tsx', 'w') as f:
    f.write(content)
