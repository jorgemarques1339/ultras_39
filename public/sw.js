// Service Worker - Grupo 39 Rio Ave FC PWA
const CACHE_NAME = 'grupo39-cache-v7';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/maskable-icon-512.png',
];

// Instalação: Cache de ficheiros fundamentais
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[SW] Aviso ao pre-carregar alguns assets:', err);
      });
    })
  );
  self.skipWaiting();
});

// Ativação: Limpeza de caches antigas
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: Network First com fallback para cache
self.addEventListener('fetch', (event) => {
  // Ignorar pedidos que não sejam GET e esquemas não http/https
  if (event.request.method !== 'GET' || !event.request.url.startsWith('http')) {
    return;
  }

  // Não interceptar chamadas de websocket / metro hot reload / APIs em tempo real (Supabase)
  if (
    event.request.url.includes('_expo/hot') ||
    event.request.url.includes('sockjs') ||
    event.request.url.includes('supabase.co')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Se a resposta for válida e não for HTML devolvido para um pedido JS/CSS, guarda cópia na cache
        const contentType = networkResponse.headers.get('content-type') || '';
        const isScriptOrStyle = /\.(js|css)(\?|$)/i.test(event.request.url);
        if (
          networkResponse &&
          networkResponse.status === 200 &&
          !(isScriptOrStyle && contentType.includes('text/html'))
        ) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(async () => {
        // Modo offline: tenta encontrar o recurso na cache
        const cachedResponse = await caches.match(event.request);
        if (cachedResponse) {
          return cachedResponse;
        }

        // Se for navegação de página e falhar a rede, devolve a raiz da cache
        if (event.request.mode === 'navigate') {
          const fallback = await caches.match('/');
          if (fallback) return fallback;
        }

        return new Response('Sem ligação à Internet', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: new Headers({ 'Content-Type': 'text/plain; charset=utf-8' }),
        });
      })
  );
});

// Suporte a Notificações Push do Smartphone
self.addEventListener('push', (event) => {
  let data = {
    title: 'Grupo 39 - Rio Ave FC',
    body: 'Nova atualização da tua claque!',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
  };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/icon-192.png',
    vibrate: data.silent ? undefined : [200, 100, 200, 100, 300],
    tag: data.tag || 'grupo39-alert',
    renotify: data.renotify !== undefined ? Boolean(data.renotify) : true,
    silent: Boolean(data.silent),
    data: {
      url: data.url || '/',
    },
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

// Clique na Notificação: Abre ou foca a aplicação
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});

