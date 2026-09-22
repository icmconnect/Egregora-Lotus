import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, onSnapshot, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Bell, Send, Trash2, Sparkles, Check, AlertCircle, Plus, Megaphone, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface BroadcastMessage {
  id?: string;
  title: string;
  content: string;
  type?: 'normal' | 'important' | 'urgent';
  createdAt?: any;
  sentBy?: string;
}

export function NotificationBroadcast() {
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'normal' | 'important' | 'urgent'>('important');
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Listen to Firestore broadcasts collection in real-time
  useEffect(() => {
    const q = query(collection(db, 'broadcasts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items: BroadcastMessage[] = [];
      snapshot.forEach((docSnap) => {
        items.push({
          id: docSnap.id,
          ...docSnap.data()
        } as BroadcastMessage);
      });
      setBroadcasts(items);
      setLoading(false);
    }, (err) => {
      console.error("Erro ao carregar avisos em massa:", err);
      // Fallback without ordering if index is building
      const unsubFallback = onSnapshot(collection(db, 'broadcasts'), (snapshot) => {
        const items: BroadcastMessage[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() } as BroadcastMessage);
        });
        items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setBroadcasts(items);
        setLoading(false);
      });
      return () => unsubFallback();
    });

    return () => unsubscribe();
  }, []);

  // Request Notification Permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMsg("Por favor, preencha o título e o conteúdo do aviso.");
      return;
    }

    setSending(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const sentBy = auth.currentUser?.email || 'Master Admin';

      const payload = {
        title: title.trim(),
        content: content.trim(),
        body: content.trim(),
        type,
        target: 'all',
        createdAt: serverTimestamp(),
        sentBy,
        read: false
      };

      // 1. Save to Firestore 'notifications' and 'broadcasts' collections
      await Promise.all([
        addDoc(collection(db, 'notifications'), payload),
        addDoc(collection(db, 'broadcasts'), payload)
      ]);

      // 2. Trigger native Web Push via Service Worker
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          title: `📢 ${title.trim()}`,
          body: content.trim(),
          url: '/app'
        });
      }

      // 3. Fallback browser Notification
      if ('Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`📢 ${title.trim()}`, {
            body: content.trim(),
            icon: '/icon.png',
            badge: '/icon.png'
          });
        } catch (_) {}
      }

      setSuccessMsg("Aviso registrado e notificação disparada com sucesso!");
      setTitle('');
      setContent('');
      setType('important');

      setTimeout(() => {
        setSuccessMsg(null);
        setShowModal(false);
      }, 1500);

    } catch (err: any) {
      console.error("Erro ao enviar notificação:", err);
      setErrorMsg(`Erro ao salvar notificação: ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  const handleDeleteBroadcast = async (id: string) => {
    if (!window.confirm("Deseja realmente remover esta notificação histórica?")) return;
    try {
      await deleteDoc(doc(db, 'broadcasts', id));
    } catch (err: any) {
      alert(`Erro ao deletar notificação: ${err.message}`);
    }
  };

  const formatDate = (val: any) => {
    if (!val) return 'Recentemente';
    try {
      let date: Date;
      if (typeof val.toDate === 'function') date = val.toDate();
      else if (val.seconds) date = new Date(val.seconds * 1000);
      else date = new Date(val);
      return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch (_) {
      return 'Recentemente';
    }
  };

  return (
    <div className="bg-quantum-card border border-quantum-border p-6 rounded-3xl space-y-6 shadow-xl relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-violet-purple/20 text-violet-purple border border-violet-purple/30">
              <Megaphone className="w-5 h-5 text-neon-cyan" />
            </div>
            <h2 className="text-xl font-display font-bold text-text-main">Central de Notificações & Push Broadcast</h2>
          </div>
          <p className="text-text-muted text-xs mt-1">Dispare avisos em massa nativos para a tela dos celulares e computadores de todos os alunos.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-purple to-neon-cyan hover:brightness-110 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-violet-purple/20 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Notificação em Massa</span>
        </button>
      </div>

      {/* History Feed */}
      <div className="space-y-3 relative z-10">
        <h3 className="text-xs font-mono uppercase text-text-muted tracking-wider font-bold">Avisos Disparados Recentemente ({broadcasts.length})</h3>

        {loading ? (
          <div className="p-6 text-center text-xs text-text-muted animate-pulse bg-overlay-soft rounded-2xl border border-quantum-border">
            Sintonizando histórico de avisos no Firestore...
          </div>
        ) : broadcasts.length === 0 ? (
          <div className="p-8 text-center text-xs text-text-muted bg-overlay-soft rounded-2xl border border-quantum-border space-y-2">
            <Bell className="w-8 h-8 text-text-muted mx-auto" />
            <p>Nenhum aviso em massa disparado ainda.</p>
            <button
              onClick={() => setShowModal(true)}
              className="text-neon-cyan font-bold hover:underline cursor-pointer"
            >
              Clique aqui para enviar o primeiro aviso
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {broadcasts.map((b) => (
              <div 
                key={b.id} 
                className="bg-quantum-elevated border border-quantum-border hover:border-neon-cyan/40 p-4 rounded-2xl relative group transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      b.type === 'urgent' ? 'bg-danger-red animate-ping' : b.type === 'important' ? 'bg-gold-amber' : 'bg-neon-cyan'
                    }`} />
                    <h4 className="text-sm font-bold text-text-main leading-tight">{b.title}</h4>
                  </div>

                  <button
                    onClick={() => b.id && handleDeleteBroadcast(b.id)}
                    className="p-1 text-text-muted hover:text-danger-red opacity-80 hover:opacity-100 transition-colors cursor-pointer rounded-lg hover:bg-overlay-soft"
                    title="Remover aviso"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-text-main/80 leading-relaxed mb-3 whitespace-pre-wrap">{b.content}</p>

                <div className="flex items-center justify-between text-[10px] text-text-muted border-t border-quantum-border pt-2">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3 text-text-muted" />
                    {formatDate(b.createdAt)}
                  </span>
                  <span className="font-mono text-violet-purple">{b.sentBy}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Composition Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-quantum-backdrop backdrop-blur-md">
          <div className="bg-quantum-card border border-quantum-border p-6 md:p-8 rounded-3xl max-w-lg w-full shadow-2xl relative animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-quantum-border mb-6">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-neon-cyan" />
                <h3 className="text-lg font-display font-bold text-text-main">Criar Aviso em Massa (Push)</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-text-muted hover:text-text-main transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 mb-4 bg-danger-red/10 border border-danger-red/20 rounded-xl text-xs text-danger-red flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 mb-4 bg-success-green/10 border border-success-green/20 rounded-xl text-xs text-success-green flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1.5">Título da Notificação</label>
                <input
                  type="text"
                  placeholder="Ex: Próxima Aula Ao Vivo de Alinhamento Quântico"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-3 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50 placeholder:text-text-muted/60"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1.5">Conteúdo / Mensagem</label>
                <textarea
                  rows={4}
                  placeholder="Ex: A nossa próxima aula online será nesta segunda-feira, às 20:00. Esteja presente para tirar dúvidas sobre a transição da Persona B!"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-3 text-sm text-text-main focus:outline-none focus:border-neon-cyan/50 placeholder:text-text-muted/60 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-muted mb-1.5">Prioridade do Aviso</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-quantum-bg border border-quantum-border rounded-xl px-4 py-2.5 text-xs text-text-main focus:outline-none focus:border-neon-cyan/50 cursor-pointer"
                >
                  <option value="important">⭐ Importante (Destaque Dourado)</option>
                  <option value="normal">ℹ️ Normal (Informativo)</option>
                  <option value="urgent">🚨 Urgente (Alerta Vermelho)</option>
                </select>
              </div>

              <div className="p-3 bg-violet-purple/10 border border-violet-purple/20 rounded-xl text-[11px] text-violet-purple leading-relaxed">
                ✨ <strong>Como funciona:</strong> Ao enviar, este aviso é sincronizado no banco de dados Firestore para exibição nos painéis dos alunos e dispara um alerte Web Push em segundo plano.
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-quantum-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-overlay-soft hover:bg-overlay-medium text-text-main text-xs font-medium transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-purple to-neon-cyan text-white text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-violet-purple/30 flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Disparando...' : 'Salvar e Disparar Notificação'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
