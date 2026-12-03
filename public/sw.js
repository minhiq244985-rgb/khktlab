/* ScienceLab 3D Service Worker v3: Hỗ trợ PWA đa nền tảng & tải trọn bộ thí nghiệm Offline */
const VERSION = "v3-offline-2026";
const STATIC_CACHE = `sciencelab-static-${VERSION}`;
const PAGE_CACHE = `sciencelab-pages-${VERSION}`;

const PRECACHE_URLS = [
  "/",
  "/manifest.json",
  "/favicon.svg",
  "/apple-touch-icon.png",
  "/icons/favicon-32.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/hdri/dikhololo_night_1k.hdr",
  "/fonts/DejaVuSans.ttf",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGE_CACHE)
      .then((cache) => Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => ![STATIC_CACHE, PAGE_CACHE].includes(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function broadcastMessage(payload) {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage(payload);
  }
}

function extractStaticAssetsFromHtml(html) {
  const matches = html.match(/\/_next\/static\/[^"'\s<>\\)]+/g) || [];
  return [...new Set(matches)];
}

function extractDynamicChunksFromJs(jsText) {
  const matches = jsText.match(/static\/chunks\/[^"'\s<>\\)]+\.(?:js|css)/g) || [];
  return [...new Set(matches.map((m) => `/_next/${m}`))];
}

async function cacheStaticAsset(staticCache, assetUrl, seenAssets) {
  if (seenAssets.has(assetUrl)) return;
  seenAssets.add(assetUrl);

  try {
    const existing = await staticCache.match(assetUrl);
    if (existing) return;

    const res = await fetch(assetUrl, { credentials: "same-origin" });
    if (!res || !res.ok) return;

    await staticCache.put(assetUrl, res.clone());

    if (assetUrl.endsWith(".js")) {
      const jsText = await res.text();
      const nestedChunks = extractDynamicChunksFromJs(jsText);
      for (const nestedUrl of nestedChunks) {
        if (!seenAssets.has(nestedUrl)) {
          await cacheStaticAsset(staticCache, nestedUrl, seenAssets);
        }
      }
    }
  } catch {
    /* Bỏ qua asset đơn lẻ lỗi để không làm gián đoạn quá trình tải offline */
  }
}

async function cacheSingleExperiment(url, pageCache, staticCache, seenAssets) {
  let ok = false;
  try {
    const htmlRes = await fetch(url, { credentials: "same-origin" });
    if (htmlRes && htmlRes.ok) {
      await pageCache.put(url, htmlRes.clone());
      ok = true;

      const htmlText = await htmlRes.text();
      const assets = extractStaticAssetsFromHtml(htmlText);
      for (const assetUrl of assets) {
        await cacheStaticAsset(staticCache, assetUrl, seenAssets);
      }
    }
  } catch {
    /* ignore */
  }

  // Lưu thêm RSC payload để điều hướng Next.js App Router (<Link>) hoạt động offline mượt mà
  try {
    const rscRes = await fetch(url, {
      headers: { RSC: "1" },
      credentials: "same-origin",
    });
    if (rscRes && rscRes.ok) {
      await pageCache.put(new Request(`${url}?__rsc=1`), rscRes);
    }
  } catch {
    /* ignore */
  }

  return ok;
}

let isCachingAll = false;

async function handleCacheAllExperiments(urls) {
  if (isCachingAll) return;
  isCachingAll = true;

  try {
    const pageCache = await caches.open(PAGE_CACHE);
    const staticCache = await caches.open(STATIC_CACHE);
    const seenAssets = new Set();
    const total = urls.length;

    await broadcastMessage({
      type: "CACHE_PROGRESS",
      completed: 0,
      total,
      phase: "static",
    });

    // 1. Tải trước các tài nguyên nền tảng trong public/ & trang chủ
    await Promise.allSettled(
      PRECACHE_URLS.map(async (assetUrl) => {
        const targetCache = isStaticAssetPath(assetUrl) ? staticCache : pageCache;
        const hit = await targetCache.match(assetUrl);
        if (hit) return;
        const res = await fetch(assetUrl, { credentials: "same-origin" });
        if (res && res.ok) {
          await targetCache.put(assetUrl, res.clone());
          if (assetUrl === "/") {
            const htmlText = await res.text();
            const homeAssets = extractStaticAssetsFromHtml(htmlText);
            for (const a of homeAssets) {
              await cacheStaticAsset(staticCache, a, seenAssets);
            }
          }
        }
      })
    );

    // 2. Tải lần lượt theo lô (concurrency = 4) toàn bộ trang thí nghiệm & chunk JS/CSS
    let completed = 0;
    let succeeded = 0;
    let failed = 0;
    const batchSize = 4;

    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map(async (url) => {
          const ok = await cacheSingleExperiment(url, pageCache, staticCache, seenAssets);
          completed += 1;
          if (ok) succeeded += 1;
          else failed += 1;
          await broadcastMessage({
            type: "CACHE_PROGRESS",
            completed,
            total,
            currentUrl: url,
            phase: "experiments",
          });
          return ok;
        })
      );
      void results;
    }

    await broadcastMessage({
      type: "CACHE_COMPLETE",
      total,
      succeeded,
      failed,
    });
  } catch (err) {
    await broadcastMessage({
      type: "CACHE_ERROR",
      message: err instanceof Error ? err.message : "Lỗi không xác định khi lưu đệm Offline",
    });
  } finally {
    isCachingAll = false;
  }
}

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "CACHE_ALL_EXPERIMENTS" && Array.isArray(data.urls)) {
    event.waitUntil(handleCacheAllExperiments(data.urls));
  }
});

function isStaticAssetPath(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/hdri/") ||
    /\.(?:png|jpg|jpeg|svg|webp|ico|woff2?|ttf|hdr|js|css)$/i.test(pathname)
  );
}

function isStaticAsset(url) {
  return (
    isStaticAssetPath(url.pathname) ||
    url.hostname === "fonts.gstatic.com" ||
    url.hostname === "fonts.googleapis.com"
  );
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.pathname.startsWith("/api/")) return;

  // Yêu cầu RSC payload của Next.js App Router
  const isRscRequest = req.headers.get("RSC") === "1" || url.searchParams.has("_rsc");
  if (isRscRequest && url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(new Request(`${url.pathname}?__rsc=1`), copy));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(PAGE_CACHE);
          return (
            (await cache.match(new Request(`${url.pathname}?__rsc=1`))) ||
            (await cache.match(req)) ||
            Response.error()
          );
        })
    );
    return;
  }

  // Điều hướng trang HTML (Network-First, fallback Cache theo pathname)
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(PAGE_CACHE);
          return (
            (await cache.match(url.pathname)) ||
            (await cache.match(req)) ||
            (await cache.match("/"))
          );
        })
    );
    return;
  }

  // Tài nguyên tĩnh (Cache-First, cập nhật nền khi có mạng)
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(req, { ignoreSearch: url.pathname.startsWith("/_next/static/") }).then((hit) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res && (res.ok || res.type === "opaque")) {
                cache.put(req, res.clone());
              }
              return res;
            })
            .catch(() => hit);
          return hit || networkFetch;
        })
      )
    );
  }
});
