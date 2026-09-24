// Safari antigo não suporta certas APIs de SW
if (typeof caches === 'undefined') {
  // Pular registro do Service Worker no Safari antigo
  self.addEventListener = function() {};
}

const CACHE_VERSION = 'egregora-v3-2026-09-22';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // ... código existente
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
  // ... limpar caches antigos
});

// Firebase Cloud Messaging background handler
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.8.0/firebase-messaging-compat.js');

try {
  firebase.initializeApp({
    projectId: "gen-lang-client-0688119312",
    appId: "1:829184726807:web:189741b81c25ab7d440952",
    apiKey: "AIzaSyANVUjZ9gOO-pwf4GFVrs6g4Fd4lRS3ogU",
    authDomain: "gen-lang-client-0688119312.firebaseapp.com",
    storageBucket: "gen-lang-client-0688119312.firebasestorage.app",
    messagingSenderId: "829184726807",
  });

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    console.log('[sw.js] FCM background payload received:', payload);
    const notificationTitle = payload.notification?.title || payload.data?.title || 'Egrégora Lotus';
    const notificationOptions = {
      body: payload.notification?.body || payload.data?.body || payload.data?.content || 'Novo aviso frequencial recebido no Portal Quântico.',
      icon: '/icon.png',
      badge: '/icon.png',
      vibrate: [200, 100, 200],
      data: { url: payload.data?.url || '/app' }
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
  });
} catch (e) {
  console.warn('[sw.js] FCM listener initialization note:', e);
}

const CACHE_NAME = 'egregora-v2';
const PRECACHE_URLS = [
  '/',
  '/login',
  '/capa-video.jpg',
  '/icon.svg',
  '/manifest.json'
];

// Install Service Worker and Precache core application shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      console.log('[Service Worker] Precaching core app shell:', PRECACHE_URLS);
      try {
        await cache.addAll(PRECACHE_URLS);
      } catch (err) {
        console.warn('[SW] Precache parcial falhou, continuando:', err);
        for (const url of PRECACHE_URLS) {
          try {
            await cache.add(url);
          } catch (e) {
            console.warn('[SW] Falha ao cachear:', url, e);
          }
        }
      }
    }).then(() => self.skipWaiting())
  );
});

// Activate and clean up obsolete caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Deleting outdated cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Intercept requests and serve from cache or network with offline fallbacks
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Ignore non-http/https requests
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Bypass Service Worker for API calls and backend proxy
  if (url.pathname.startsWith('/api')) {
    return;
  }

  // Let Firebase handle auth & firestore requests natively
  if (
    url.host.includes('firestore.googleapis.com') || 
    url.host.includes('identitytoolkit.googleapis.com') || 
    url.host.includes('securetoken.googleapis.com')
  ) {
    return;
  }

  // Bypass Service Worker for live media streaming & Range requests to prevent iOS/Safari audio issues
  if (
    event.request.headers.get('range') ||
    event.request.destination === 'audio' ||
    event.request.destination === 'video' ||
    url.pathname.endsWith('.mp3') ||
    url.host.includes('soundhelix.com')
  ) {
    return;
  }

  // Navigation Strategy (Network first with Offline HTML fallback)
  if (
    event.request.mode === 'navigate' || 
    url.pathname === '/' || 
    url.pathname.startsWith('/app') ||
    url.pathname === '/index.html'
  ) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Cache fresh response clone
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Offline fallback: serve cached index.html or root app shell
          return caches.match(event.request)
            .then((cached) => cached || caches.match('/index.html') || caches.match('/'));
        })
    );
    return;
  }

  // Stale-While-Revalidate Strategy for Static Assets (js, css, images, fonts)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Revalidate in background
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseToCache);
              });
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(event.request);
    })
  );
});

// Handle PWA notification click to open or focus app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.url || '/app';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Handle Web Push Notifications (Native PWA Push API)
self.addEventListener('push', (event) => {
  let data = {
    title: 'Egrégora Lotus',
    body: 'Você recebeu um novo aviso frequencial no Portal Quântico!',
    url: '/app'
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body || data.content,
    icon: '/icon.png',
    badge: '/icon.png',
    vibrate: [200, 100, 200],
    data: { url: data.url || '/app' }
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Egrégora Lotus', options)
  );
});

// Handle background postMessage from client tab
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, url } = event.data;
    self.registration.showNotification(title || 'Egrégora Lotus', {
      body,
      icon: '/icon.png',
      badge: '/icon.png',
      vibrate: [200, 100, 200],
      data: { url: url || '/app' }
    });
  }
});

