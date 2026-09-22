import re

with open('src/pages/Admin.tsx', 'r') as f:
    content = f.read()

tab_button = """        <button
          onClick={() => setActiveTab('spotify')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'spotify'
              ? 'bg-gradient-to-r from-violet-purple to-neon-cyan text-white shadow-lg shadow-violet-purple/20'
              : 'bg-overlay-soft hover:bg-overlay-medium text-text-muted hover:text-text-main'
          }`}
        >
          <Music2 className="w-4 h-4" />
          Meditações Spotify
        </button>"""

content = content.replace("        <button\n          onClick={() => setActiveTab('covers')", tab_button + "\n        <button\n          onClick={() => setActiveTab('covers')")

spotify_section = """
      {activeTab === 'spotify' && (
        <div className="space-y-6">
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 shadow-xl">
            <h2 className="text-xl font-display font-bold text-text-main flex items-center gap-2 mb-4">
              <Music2 className="w-5 h-5 text-neon-cyan" />
              Meditações Guiadas (Spotify)
            </h2>
            <form onSubmit={handleAddSpotifyMeditation} className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Título da Meditação</label>
                <input required type="text" value={spotifyForm.title} onChange={e => setSpotifyForm({...spotifyForm, title: e.target.value})} className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">Descrição</label>
                <textarea required value={spotifyForm.description} onChange={e => setSpotifyForm({...spotifyForm, description: e.target.value})} className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50 h-20 resize-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">URL da Capa (Imagem)</label>
                <input type="url" value={spotifyForm.cover} onChange={e => setSpotifyForm({...spotifyForm, cover: e.target.value})} className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1">URL de Embed (Spotify)</label>
                <input required type="url" value={spotifyForm.embedUrl} onChange={e => setSpotifyForm({...spotifyForm, embedUrl: e.target.value})} className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-3 py-2 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50" placeholder="https://open.spotify.com/embed/episode/..." />
                <p className="text-[10px] text-text-muted mt-1">Clique em Compartilhar &gt; Incorporar episódio no Spotify para obter o link correto.</p>
              </div>
              <button type="submit" className="px-5 py-2.5 bg-neon-cyan text-black hover:bg-neon-cyan/90 font-bold text-xs rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer">
                <Plus className="w-4 h-4" />
                Adicionar Meditação
              </button>
            </form>
          </div>
          
          <div className="bg-quantum-card border border-quantum-border rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-text-main mb-4">Meditações Cadastradas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {spotifyMeditations.map(med => (
                <div key={med.id} className="bg-overlay-soft border border-quantum-border rounded-xl p-4 flex flex-col gap-2">
                  <h4 className="font-bold text-sm text-text-main">{med.title}</h4>
                  <p className="text-xs text-text-muted line-clamp-2 flex-1">{med.description}</p>
                  <button onClick={() => handleRemoveSpotifyMeditation(med)} className="mt-2 text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer self-start">
                    <Trash2 className="w-3.5 h-3.5" />
                    Remover
                  </button>
                </div>
              ))}
              {spotifyMeditations.length === 0 && (
                <p className="text-xs text-text-muted italic col-span-full">Nenhuma meditação cadastrada.</p>
              )}
            </div>
          </div>
        </div>
      )}
"""

content = content.replace("      {activeTab === 'broadcast' && (", spotify_section + "\n      {activeTab === 'broadcast' && (")

# imports and state
if "import { Music2" not in content:
    content = content.replace("import { Trash2, ", "import { Music2, Trash2, ")

state_str = """
  const [activeTab, setActiveTab] = useState<'users' | 'broadcast' | 'inactivity' | 'covers' | 'spotify'>('users');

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

content = re.sub(r'const \[activeTab, setActiveTab\] = useState<\'users\' \| \'broadcast\' \| \'inactivity\' \| \'covers\'>\(\'users\'\);', state_str, content)

with open('src/pages/Admin.tsx', 'w') as f:
    f.write(content)
