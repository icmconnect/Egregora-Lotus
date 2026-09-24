import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Bell, X, Megaphone, Clock, Sparkles } from 'lucide-react';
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

export function NotificationBell() {
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const lastRead = localStorage.getItem('last_read_broadcast_time') || '0';
    const lastReadTimestamp = parseInt(lastRead, 10);

    const qNotifications = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsubscribeNotifications = onSnapshot(qNotifications, (snapshot) => {
      const itemsMap = new Map<string, BroadcastMessage>();
      let newCount = 0;

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const item: BroadcastMessage = {
          id: docSnap.id,
          title: data.title,
          content: data.content || data.body || '',
          type: data.type || 'normal',
          createdAt: data.createdAt,
          sentBy: data.sentBy || 'Master Admin'
        };

        const key = `${item.title}_${item.content}`;
        itemsMap.set(key, item);

        const itemTime = item.createdAt?.seconds ? item.createdAt.seconds * 1000 : Date.now();
        if (itemTime > lastReadTimestamp) {
          newCount++;
        }
      });

      const itemsList = Array.from(itemsMap.values());
      itemsList.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      setBroadcasts(itemsList);
      setUnreadCount(newCount);
    }, (_) => {
      // Fallback: listen to broadcasts collection
      const unsubFallback = onSnapshot(collection(db, 'broadcasts'), (snapshot) => {
        const items: BroadcastMessage[] = [];
        snapshot.forEach((docSnap) => {
          items.push({ id: docSnap.id, ...docSnap.data() } as BroadcastMessage);
        });
        items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setBroadcasts(items);
      });
      return () => unsubFallback();
    });

    return () => unsubscribeNotifications();
  }, []);

  const handleOpen = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0);
      localStorage.setItem('last_read_broadcast_time', Date.now().toString());
    }
  };

  const formatDate = (val: any) => {
    if (!val) return 'Recentemente';
    try {
      let date: Date;
      if (typeof val.toDate === 'function') date = val.toDate();
      else if (val.seconds) date = new Date(val.seconds * 1000);
      else date = new Date(val);
      return format(date, "dd/MM 'às' HH:mm", { locale: ptBR });
    } catch (_) {
      return 'Recentemente';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 cursor-pointer flex items-center justify-center"
        title="Central de Avisos e Notificações"
      >
        <Bell className="w-4 h-4 text-gold-amber" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white font-extrabold text-[10px] rounded-full flex items-center justify-center animate-bounce shadow-[0_0_10px_rgba(239,68,68,0.8)]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Drawer Overlay Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-end p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-quantum-card border border-quantum-border w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4 relative mt-12 md:mt-2">
            <div className="flex items-center justify-between pb-3 border-b border-quantum-border">
              <div className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-gold-amber" />
                <h3 className="text-sm font-display font-bold text-text-main">Central de Avisos</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-text-muted hover:text-text-main hover:bg-overlay-soft rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
              {broadcasts.length === 0 ? (
                <div className="p-6 text-center text-xs text-text-muted space-y-2">
                  <Sparkles className="w-6 h-6 text-text-muted mx-auto" />
                  <p>Nenhum aviso transmitido ainda.</p>
                </div>
              ) : (
                broadcasts.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 bg-quantum-card border border-quantum-border rounded-2xl space-y-1.5 hover:border-gold-amber/30 shadow-sm transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${
                        b.type === 'urgent' ? 'bg-red-400' : b.type === 'important' ? 'bg-amber-400' : 'bg-cyan-400'
                      }`} />
                      <h4 className="text-xs font-bold text-text-main leading-tight">{b.title}</h4>
                    </div>

                    <p className="text-xs text-text-muted leading-relaxed whitespace-pre-wrap">{b.content}</p>

                    <div className="flex items-center justify-between text-[10px] text-text-muted pt-1">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 opacity-50" />
                        {formatDate(b.createdAt)}
                      </span>
                      <span className="text-violet-300 font-mono">{b.sentBy}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-full py-2 bg-overlay-soft hover:bg-overlay-medium text-text-main font-bold text-xs rounded-xl transition-all cursor-pointer border border-quantum-border"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
