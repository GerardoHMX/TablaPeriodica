/* Service worker: permite usar la tabla sin conexión.
   Cambia VERSION cada vez que publiques cambios para refrescar la caché. */
const VERSION = "tabla-v21";
const ARCHIVOS = [
    "./",
    "index.html",
    "tablaPeriodica.css",
    "tablaAlimentos.css",
    "aprendizaje.css",
    "constantes.js",
    "coincidenciaAlimentos.js",
    "elementosDeLaTablaPeriodica.js",
    "flashcards.js",
    "frases.js",
    "frasesDatos.js",
    "juegos.js",
    "manifest.webmanifest",
    "iconos/icono.svg",
    "iconos/icono-192.png",
    "iconos/icono-512.png",
];

self.addEventListener("install", (e) => {
    e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((ruta) => new Request(ruta, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
    e.waitUntil(
        caches
            .keys()
            .then((claves) => Promise.all(claves.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

/* Responde rápido desde la caché y la actualiza en segundo plano */
self.addEventListener("fetch", (e) => {
    if (e.request.method !== "GET") return;
    const url = new URL(e.request.url);
    const propio = url.origin === location.origin;
    const fuentes = url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com");
    // Comparte dominio con el widget de Lienzo Web: ese va siempre directo a la red
    if (url.pathname.startsWith("/lienzo-web/")) return;
    if (!propio && !fuentes) return;

    e.respondWith(
        caches.open(VERSION).then(async (cache) => {
            const enCache = await cache.match(e.request, { ignoreSearch: propio });
            const deRed = fetch(e.request)
                .then((resp) => {
                    if (resp.ok || resp.type === "opaque") cache.put(e.request, resp.clone());
                    return resp;
                })
                .catch(() => enCache);
            return enCache || deRed;
        })
    );
});
