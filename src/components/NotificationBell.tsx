import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Bell, X, Megaphone, Clock, Sparkles, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAppContext } from '../context/AppContext';

interface BroadcastMessage {
  id?: string;
  title: string;
  content: string;
  type?: 'normal' | 'important' | 'urgent';
  createdAt?: any;
  sentBy?: string;
  forAdminsOnly?: boolean;
}

export function NotificationBell() {
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedBroadcast, setSelectedBroadcast] = useState<BroadcastMessage | null>(null);
  const { isMasterAdmin } = useAppContext();

  useEffect(() => {
    const lastRead = localStorage.getItem('last_read_broadcast_time') || '0';
    const lastReadTimestamp = parseInt(lastRead, 10);

    const q = query(collection(db, 'broadcasts'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: BroadcastMessage[] = [];
        let newCount = 0;

        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.forAdminsOnly === true && !isMasterAdmin) return;

          const item: BroadcastMessage = {
            id: docSnap.id,
            title: data.title || 'Aviso',
            content: data.content || data.body || data.message || '',
            type: data.type || (data.priority === 'info' ? 'normal' : 'important'),
            createdAt: data.createdAt,
            sentBy: data.sentBy || 'Master Admin',
            forAdminsOnly: data.forAdminsOnly === true,
          };

          items.push(item);

          const itemTime = item.createdAt?.seconds
            ? item.createdAt.seconds * 1000
            : (item.createdAt ? new Date(item.createdAt).getTime() : Date.now());

          if (itemTime > lastReadTimestamp) newCount++;
        });

        setBroadcasts(items);
        setUnreadCount(newCount);
      },
      (err) => {
        console.warn('[NotificationBell] Fallback sem orderBy:', err);
        const unsubFallback = onSnapshot(collection(db, 'broadcasts'), (snapshot) => {
          const items: BroadcastMessage[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            if (data.forAdminsOnly === true && !isMasterAdmin) return;
            items.push({
              id: docSnap.id,
              title: data.title || 'Aviso',
              content: data.content || data.body || data.message || '',
              type: data.type || (data.priority === 'info' ? 'normal' : 'important'),
              createdAt: data.createdAt,
              sentBy: data.sentBy || 'Master Admin',
              forAdminsOnly: data.forAdminsOnly === true,
            });
          });
          items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
          setBroadcasts(items);
        });
        return () => unsubFallback();
      }
    );

    return () => unsubscribe();
  }, [isMasterAdmin]);

  const handleOpen = () => {
    setIsOpen(!isOpen);
    setSelectedBroadcast(null);
    if (!isOpen) {
      setUnreadCount(0);
      localStorage.setItem('last_read_broadcast_time', Date.now().toString());
    }
  };

  const formatDate = (val: any) => {
    if (!val) return 'Recentemente';
    try {
      let date: Date;
      if (typeof val?.toDate === 'function') date = val.toDate();
      else if (val?.seconds) date = new Date(val.seconds * 1000);
      else date = new Date(val);
      if (isNaN(date.getTime())) return 'Recentemente';
      return format(date, "dd/MM 'às' HH:mm", { locale: ptBR });
    } catch (_) {
      return 'Recentemente';
    }
  };

  const modal = isOpen
    ? createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => {
            setIsOpen(false);
            setSelectedBroadcast(null);
          }}
        >
          <div
            className="bg-quantum-card border border-quantum-border w-full max-w-md max-h-[85vh] rounded-3xl p-5 shadow-2xl flex flex-col relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-quantum-border mb-3 shrink-0">
              <div className="flex items-center gap-2">
                {selectedBroadcast ? (
                  <button
                    onClick={() => setSelectedBroadcast(null)}
                    className="p-1 text-text-muted hover:text-text-main hover:bg-quantum-elevated rounded-lg transition-colors cursor-pointer"
                    title="Voltar"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                ) : (
                  <Megaphone className="w-4 h-4 text-gold-amber" />
                )}
                <h3 className="text-sm font-display font-bold text-text-main">
                  {selectedBroadcast ? 'Mensagem' : 'Central de Avisos'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setSelectedBroadcast(null);
                }}
                className="p-1.5 text-text-muted hover:text-text-main hover:bg-quantum-elevated rounded-lg transition-colors cursor-pointer"
                title="Fechar"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Conteúdo: detalhe OU lista */}
            {selectedBroadcast ? (
              <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      selectedBroadcast.type === 'urgent'
                        ? 'bg-danger-red'
                        : selectedBroadcast.type === 'important'
                        ? 'bg-gold-amber'
                        : 'bg-neon-cyan'
                    }`}
                  />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    {selectedBroadcast.type === 'urgent'
                      ? 'Urgente'
                      : selectedBroadcast.type === 'important'
                      ? 'Importante'
                      : 'Informativo'}
                  </span>
                  {selectedBroadcast.forAdminsOnly && (
                    <span className="text-[9px] font-bold text-gold-amber bg-gold-amber/15 border border-gold-amber/30 px-1.5 py-0.5 rounded-full uppercase">
                      Admin
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-display font-bold text-text-main leading-snug">
                  {selectedBroadcast.title}
                </h2>

                <p className="text-sm text-text-main/90 leading-relaxed whitespace-pre-wrap">
                  {selectedBroadcast.content}
                </p>

                <div className="flex items-center justify-between text-[10px] text-text-muted/70 pt-3 border-t border-quantum-border">
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {formatDate(selectedBroadcast.createdAt)}
                  </span>
                  <span className="font-mono">{selectedBroadcast.sentBy}</span>
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {broadcasts.length === 0 ? (
                  <div className="p-6 text-center text-xs text-text-muted space-y-2">
                    <Sparkles className="w-6 h-6 text-text-muted/40 mx-auto" />
                    <p>Nenhum aviso transmitido ainda.</p>
                  </div>
                ) : (
                  broadcasts.map((b) => (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => setSelectedBroadcast(b)}
                      className="w-full text-left p-3.5 bg-quantum-bg border border-quantum-border rounded-2xl space-y-1.5 hover:border-gold-amber/60 hover:bg-quantum-elevated transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            b.type === 'urgent'
                              ? 'bg-danger-red'
                              : b.type === 'important'
                              ? 'bg-gold-amber'
                              : 'bg-neon-cyan'
                          }`}
                        />
                        <h4 className="text-xs font-bold text-text-main leading-tight flex-1">
                          {b.title}
                        </h4>
                        {b.forAdminsOnly && (
                          <span className="text-[9px] font-bold text-gold-amber bg-gold-amber/15 border border-gold-amber/30 px-1.5 py-0.5 rounded-full uppercase">
                            Admin
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                        {b.content}
                      </p>

                      <div className="flex items-center justify-between text-[10px] text-text-muted/70 pt-1">
                        <span className="flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {formatDate(b.createdAt)}
                        </span>
                        <span className="font-mono">{b.sentBy}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            <button
              onClick={() => {
                if (selectedBroadcast) {
                  setSelectedBroadcast(null);
                } else {
                  setIsOpen(false);
                }
              }}
              className="mt-3 w-full py-2.5 bg-quantum-bg hover:bg-quantum-elevated text-text-main font-bold text-xs rounded-xl transition-all cursor-pointer border border-quantum-border shrink-0"
            >
              {selectedBroadcast ? 'Voltar para lista' : 'Fechar'}
            </button>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative p-2 text-text-muted hover:text-text-main bg-quantum-card hover:bg-quantum-elevated rounded-xl transition-all border border-quantum-border cursor-pointer flex items-center justify-center"
        title="Central de Avisos e Notificações"
      >
        <Bell className="w-4 h-4 text-gold-amber" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-danger-red text-white font-extrabold text-[10px] rounded-full flex items-center justify-center animate-bounce shadow-[0_0_10px_rgba(239,68,68,0.8)]">
            {unreadCount}
          </span>
        )}
      </button>

      {modal}
    </div>
  );
}