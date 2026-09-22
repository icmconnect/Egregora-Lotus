with open('src/pages/Admin.tsx', 'r') as f:
    lines = f.readlines()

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

# Insert at line 39 (right after activeTab)
lines.insert(39, states)

with open('src/pages/Admin.tsx', 'w') as f:
    f.writelines(lines)
