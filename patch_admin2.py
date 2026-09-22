import re

with open('src/pages/Admin.tsx', 'r') as f:
    content = f.read()

# Fix imports
if "Music2" not in content:
    content = content.replace("import { Search, ", "import { Music2, Plus, Trash2, Search, ")

# Fix activeTab type
content = re.sub(
    r"useState<'users' \| 'broadcast' \| 'inactivity' \| 'covers'>\(\s*'users'\s*\);",
    "useState<'users' | 'broadcast' | 'inactivity' | 'covers' | 'spotify'>('users');",
    content
)

# Insert the states and handlers inside the component
# I'll find where `activeTab` is defined and append the new states.
states_and_handlers = """
  const [spotifyMeditations, setSpotifyMeditations] = useState<any[]>([]);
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

content = re.sub(
    r"(useState<'users' \| 'broadcast' \| 'inactivity' \| 'covers' \| 'spotify'>\('users'\);)",
    r"\1\n" + states_and_handlers,
    content
)

# Add missing Firebase imports if needed
if "arrayUnion" not in content:
    content = content.replace("import { collection, ", "import { arrayUnion, arrayRemove, collection, ")

with open('src/pages/Admin.tsx', 'w') as f:
    f.write(content)
