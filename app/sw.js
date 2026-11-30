var API = 'https://novard-alerts.novard.workers.dev';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var m = { title: 'Novard alert', body: 'A watched position is close to liquidation.', tag: 'novard', url: './' };
    try {
      var s = await self.registration.pushManager.getSubscription();
      if (s) {
        var r = await fetch(API + '/msg?e=' + encodeURIComponent(s.endpoint), { cache: 'no-store' });
        if (r.ok) { var j = await r.json(); if (j && j.title) m = j; }
      }
    } catch (err) {}
    await self.registration.showNotification(m.title, {
      body: m.body, tag: m.tag, renotify: true, icon: '../brand/favicon.png', badge: '../brand/favicon.png', data: { url: m.url }
    });
  })());
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) { list[i].navigate(url); return list[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
