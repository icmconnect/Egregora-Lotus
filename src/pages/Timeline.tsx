import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Clock, Sparkles, Plus, HelpCircle, Compass, Calendar } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';

export default function Timeline() {
  const { state, addTimelineEvent, effectiveUser } = useAppContext();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'synchronicity' | 'past'>('synchronicity');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [oldMeaning, setOldMeaning] = useState('');
  const [newMeaning, setNewMeaning] = useState('');

  // Legacy syncronicities from Firestore collection
  const [firestoreSyncs, setFirestoreSyncs] = useState<any[]>([]);

  useEffect(() => {
    if (!effectiveUser?.uid) return;

    const q = query(
      collection(db, 'syncronicities'),
      where('userId', '==', effectiveUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logs: any[] = [];
      snapshot.forEach((doc) => {
        logs.push({ id: doc.id, ...doc.data() });
      });
      setFirestoreSyncs(logs);
    }, (err) => {
      console.warn("Snapshot listener for syncronicities in Timeline:", err);
    });

    return () => unsubscribe();
  }, [effectiveUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const eventDate = new Date().toISOString();

    addTimelineEvent({
      type: activeTab,
      date: eventDate,
      title: title.trim(),
      description: description.trim(),
      oldMeaning: activeTab === 'past' ? oldMeaning.trim() : undefined,
      newMeaning: activeTab === 'past' ? newMeaning.trim() : undefined,
    });

    // Dual persist in 'syncronicities' collection if activeTab is 'synchronicity'
    if (activeTab === 'synchronicity' && effectiveUser?.uid) {
      try {
        await addDoc(collection(db, 'syncronicities'), {
          userId: effectiveUser.uid,
          title: title.trim(),
          description: description.trim(),
          createdAt: serverTimestamp()
        });
      } catch (err) {
        console.warn("Erro ao salvar no Firestore syncronicities:", err);
      }
    }

    setShowForm(false);
    setTitle('');
    setDescription('');
    setOldMeaning('');
    setNewMeaning('');
  };

  // Combine timeline state events with firestoreSyncs to prevent duplicates or lost records
  const timelineSyncs = state.timeline.filter(e => e.type === 'synchronicity');
  
  // Convert firestoreSyncs to timeline event format if not already present
  const mergedSyncs = [...timelineSyncs];
  firestoreSyncs.forEach(fs => {
    const titleMatch = fs.title;
    const exists = timelineSyncs.some(ts => ts.title === titleMatch && ts.description === fs.description);
    if (!exists) {
      const dateStr = fs.createdAt?.toDate ? fs.createdAt.toDate().toISOString() : (fs.createdAt || new Date().toISOString());
      mergedSyncs.push({
        id: fs.id,
        type: 'synchronicity',
        date: dateStr,
        title: fs.title,
        description: fs.description
      });
    }
  });

  // Sort by date descending
  mergedSyncs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredEvents = activeTab === 'synchronicity' 
    ? mergedSyncs 
    : state.timeline.filter(e => e.type === 'past');

  return (
    <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto px-4 pb-12">
      <BackButton
        onBack={() => {
          if (showForm) {
            setShowForm(false);
          } else if (activeTab === 'past') {
            setActiveTab('synchronicity');
          } else {
            navigate('/app');
          }
        }}
        label={showForm ? 'Voltar para a Lista' : activeTab === 'past' ? 'Voltar para Sincronicidades' : 'Voltar ao Início'}
      />
      <header className="mb-6 md:mb-8 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight mb-2 text-text-main">Linha do Tempo Quântica</h1>
        <p className="text-text-muted text-sm md:text-base">
          Mapeie as sincronicidades do universo e reescreva o passado para ancorar sua nova realidade.
        </p>
      </header>

      {/* Tabs Switcher - Fully Responsive for Mobile */}
      <div className="flex p-1 bg-overlay-soft rounded-2xl border border-quantum-border w-full md:w-max mb-6">
        <button
          type="button"
          onClick={() => { setActiveTab('synchronicity'); setShowForm(false); }}
          className={`flex-1 md:w-52 py-3 px-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer ${
            activeTab === 'synchronicity' 
              ? "bg-quantum-card text-text-main shadow-sm border border-quantum-border" 
              : "text-text-muted hover:text-text-main"
          }`}
        >
          <Sparkles className="w-4 h-4 text-gold-amber shrink-0" />
          <span>Diário de Sincronicidades</span>
        </button>
        <button
          type="button"
          onClick={() => { setActiveTab('past'); setShowForm(false); }}
          className={`flex-1 md:w-56 py-3 px-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer ${
            activeTab === 'past' 
              ? "bg-quantum-card text-text-main shadow-sm border border-quantum-border" 
              : "text-text-muted hover:text-text-main"
          }`}
        >
          <Clock className="w-4 h-4 text-terracotta shrink-0" />
          <span>Reescrever o Passado</span>
        </button>
      </div>

      {/* Card Exemplo Explicativo para cada Aba */}
      <div className="bg-quantum-card border border-quantum-border rounded-2xl p-4 md:p-5 mb-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-amber">
          <HelpCircle className="w-4 h-4 text-gold-amber shrink-0" />
          <span>Exemplo e Guia Prático - {activeTab === 'synchronicity' ? 'Diário de Sincronicidades' : 'Ressignificação Quântica'}</span>
        </div>

        {activeTab === 'synchronicity' ? (
          <div className="text-xs text-text-muted leading-relaxed space-y-2">
            <p>
              <strong className="text-text-main">O que registrar aqui?</strong> Coincidências significativas, intuições confirmadas, números repetidos ou sinais do campo quântico que demonstram seu alinhamento frequencial com sua nova realidade.
            </p>
            <div className="p-3 bg-overlay-soft rounded-xl border border-quantum-border text-text-main/80">
              <span className="block text-[11px] font-bold text-gold-amber uppercase tracking-wide mb-1">💡 Exemplo Prático:</span>
              <p className="italic mb-1">"Pensei em expandir meu projeto pela manhã e, à tarde, recebi uma mensagem inesperada de um parceiro ideal oferecendo exatamente essa colaboração."</p>
            </div>
          </div>
        ) : (
          <div className="text-xs text-text-muted leading-relaxed space-y-2">
            <p>
              <strong className="text-text-main">O que registrar aqui?</strong> Eventos passados ou traumas que geraram crenças limitantes. Você altera a carga emocional e atribui um novo significado de aprendizado e expansão no seu presente.
            </p>
            <div className="p-3 bg-overlay-soft rounded-xl border border-quantum-border space-y-2 text-text-main/80">
              <span className="block text-[11px] font-bold text-gold-amber uppercase tracking-wide">💡 Exemplo Prático de Ressignificação:</span>
              <p className="text-text-main font-medium">Evento: <span className="font-normal text-text-muted">Demissão repentina em 2021</span></p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-danger-red/10 border border-danger-red/20 rounded-lg text-danger-red">
                  <strong>Antes significava:</strong> "Senti que era incapaz e que perderia o controle da minha vida."
                </div>
                <div className="p-2 bg-success-green/10 border border-success-green/20 rounded-lg text-success-green">
                  <strong>Agora significa:</strong> "Foi o impulso decisivo para criar meu próprio negócio com total liberdade."
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} className="bg-quantum-card border border-quantum-border rounded-3xl p-5 md:p-8 space-y-5 md:space-y-6">
          <h2 className="text-xl font-display font-bold text-text-main mb-2 flex items-center gap-2">
            {activeTab === 'synchronicity' ? (
              <>
                <Compass className="w-5 h-5 text-gold-amber" />
                <span>Registrar Sincronicidade</span>
              </>
            ) : (
              <>
                <Clock className="w-5 h-5 text-terracotta" />
                <span>Ressignificar Evento Passado</span>
              </>
            )}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
              {activeTab === 'synchronicity' ? 'Título / Símbolo / Sinal' : 'Título do Evento Passado'}
            </label>
            <input 
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3.5 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 placeholder:text-text-muted/60"
              placeholder={activeTab === 'synchronicity' ? "Ex: Vi o número 11:11 ou mensagem do parceiro" : "Ex: Demissão repentina em 2021"}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
              {activeTab === 'synchronicity' ? 'Descrição do Evento & Sensação' : 'O que aconteceu no passado?'}
            </label>
            <textarea 
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-quantum-bg border border-quantum-border rounded-xl p-3.5 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 h-28 resize-none placeholder:text-text-muted/60"
              placeholder={activeTab === 'synchronicity' ? "Descreva os detalhes da coincidência e o sentimento de alinhamento no momento..." : "Descreva sucintamente o fato corrido e a situação..."}
            />
          </div>

          {activeTab === 'past' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gold-amber uppercase tracking-wider mb-2">Significado Antigo (Limitante)</label>
                <textarea 
                  required
                  value={oldMeaning}
                  onChange={(e) => setOldMeaning(e.target.value)}
                  className="w-full bg-quantum-bg border border-gold-amber/20 rounded-xl p-3.5 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 h-24 resize-none placeholder:text-text-muted/60"
                  placeholder="Ex: Pensei que nunca daria certo em nada..."
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gold-amber uppercase tracking-wider mb-2">Novo Significado (Quântico)</label>
                <textarea 
                  required
                  value={newMeaning}
                  onChange={(e) => setNewMeaning(e.target.value)}
                  className="w-full bg-quantum-bg border border-gold-amber/20 rounded-xl p-3.5 text-sm text-text-main focus:outline-none focus:border-gold-amber/50 h-24 resize-none placeholder:text-text-muted/60"
                  placeholder="Ex: Foi o empurrão para criar minha própria empresa..."
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button 
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 py-3 bg-transparent border border-quantum-border text-text-muted hover:text-text-main hover:bg-overlay-soft rounded-xl font-medium text-sm transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="flex-1 py-3 bg-text-main text-quantum-bg hover:opacity-90 rounded-xl font-bold text-sm transition-all shadow-md cursor-pointer"
            >
              Salvar Registro
            </button>
          </div>
        </form>
      ) : (
        <button 
          onClick={() => setShowForm(true)}
          className="w-full py-4 border border-dashed border-quantum-border text-text-muted hover:text-text-main hover:border-gold-amber/40 rounded-2xl flex items-center justify-center gap-2 transition-all bg-overlay-soft hover:bg-overlay-medium cursor-pointer"
        >
          <Plus className="w-5 h-5 text-gold-amber" />
          <span className="font-semibold text-sm">
            {activeTab === 'synchronicity' ? 'Registrar Nova Sincronicidade' : 'Novo Evento para Ressignificar'}
          </span>
        </button>
      )}

      {/* Timeline List */}
      <div className="space-y-4 md:space-y-6 mt-8 relative">
        <div className="absolute left-4 md:left-6 top-0 bottom-0 w-px bg-quantum-border" />
        
        {filteredEvents.length === 0 && !showForm && (
          <div className="p-8 text-center bg-overlay-soft border border-quantum-border rounded-3xl">
            <Compass className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-main font-medium text-sm">Nenhum registro encontrado para esta aba.</p>
            <p className="text-text-muted text-xs mt-1">
              {activeTab === 'synchronicity' ? 'Esteja atento aos sinais do campo quântico ao seu redor.' : 'Atribua novos significados de expansão à sua história.'}
            </p>
          </div>
        )}

        {filteredEvents.map((event) => {
          let dateFormatted = 'Data recente';
          try {
            if (event.date) {
              dateFormatted = format(parseISO(event.date), "dd 'de' MMMM, yyyy", { locale: ptBR });
            }
          } catch {
            dateFormatted = 'Hoje';
          }

          return (
            <div key={event.id} className="relative pl-10 md:pl-14">
              <div className="absolute left-2.5 md:left-4 top-6 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-quantum-bg border-2 border-gold-amber flex items-center justify-center -translate-x-1/2" />
              <div className="bg-quantum-card border border-quantum-border rounded-2xl p-5 md:p-6 hover:border-gold-amber/40 transition-all">
                <div className="text-xs text-text-muted mb-2 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-text-muted" />
                  <span>{dateFormatted}</span>
                </div>
                <h3 className="text-base md:text-lg font-bold text-text-main mb-2">{event.title}</h3>
                <p className="text-text-muted text-sm leading-relaxed whitespace-pre-wrap">{event.description}</p>
                
                {event.type === 'past' && (
                  <div className="mt-4 pt-4 border-t border-quantum-border grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 bg-overlay-soft rounded-xl text-xs md:text-sm">
                      <span className="block text-gold-amber font-semibold mb-1">Antes significava:</span>
                      <span className="text-text-muted line-through">{event.oldMeaning}</span>
                    </div>
                    <div className="p-3 bg-gold-amber/10 border border-gold-amber/20 rounded-xl text-xs md:text-sm">
                      <span className="block text-gold-amber font-semibold mb-1">Agora significa:</span>
                      <span className="text-text-main">{event.newMeaning}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

