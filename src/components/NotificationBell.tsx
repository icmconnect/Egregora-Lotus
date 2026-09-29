import React, { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, onSnapshot, query, orderBy, limit, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { Bell, X, Megaphone, Clock, Sparkles } from 'lucide-react';

interface BroadcastMessage {
  id: string;
  title: string;
  message: string;
  createdAt: any;
  readBy?: string[];
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<BroadcastMessage[]>([]);
  const [selectedNotif, setSelectedNotif] = useState<BroadcastMessage | null>(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'broadcasts'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BroadcastMessage));
      setNotifications(items);
    });
    return () => unsubscribe();
  }, [user]);

  const handleOpenNotif = async (notif: BroadcastMessage) => {
    setSelectedNotif(notif);
    if (user && !notif.readBy?.includes(user.uid)) {
      await updateDoc(doc(db, 'broadcasts', notif.id), {
        readBy: arrayUnion(user.uid)
      });
    }
  };

  const unreadCount = user ? notifications.filter(n => !n.readBy?.includes(user.uid)).length : 0;

  return (
    <div className="relative">
      <button
        onClick={() => setSelectedNotif(null)} // Or open a drawer if needed, but per prompt we need the modal for details.
        className="relative p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 cursor-pointer flex items-center justify-center"
        title="Central de Avisos"
      >
        <Bell className="w-4 h-4 text-gold-amber" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] 
                           w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {unreadCount}
          </span>
        )}
      </button>

      {/* List (simplified for this update) - placeholder for the list */}
      <div className="absolute top-full right-0 mt-2 w-64 bg-quantum-card border border-quantum-border rounded-2xl shadow-xl overflow-hidden z-40">
        {notifications.map(n => (
          <button key={n.id} onClick={() => handleOpenNotif(n)} className="w-full text-left p-3 border-b border-quantum-border hover:bg-quantum-elevated text-xs">
            {n.title} {!n.readBy?.includes(user?.uid || '') && <span className="text-red-500">•</span>}
          </button>
        ))}
      </div>

      {selectedNotif && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
             onClick={() => setSelectedNotif(null)}>
          <div className="bg-quantum-card border border-quantum-border rounded-2xl p-6 max-w-md w-full"
               onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-main">{selectedNotif.title}</h3>
              <button onClick={() => setSelectedNotif(null)} 
                className="w-8 h-8 rounded-full bg-quantum-bg text-text-muted flex items-center justify-center hover:text-gold-amber">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-text-muted mb-6 whitespace-pre-line">{selectedNotif.message}</p>

            <div className="text-xs text-text-muted">
              {new Date(selectedNotif.createdAt?.toDate()).toLocaleDateString('pt-BR', {
                day: '2-digit', month: '2-digit', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
