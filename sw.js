// Hoops Quiz service worker.
// __PRECACHE__ / __VERSION__ 은 빌드 후 scripts/build-sw.mjs 가 out/sw.js 에서 채움.
// (public/sw.js 원본은 dev에선 등록 안 됨: components/RegisterSW.tsx 참고)
const VERSION = "053c052ea5";
const PRECACHE = ["/hoops-quiz/","/hoops-quiz/_next/static/chunks/1329d575.edb31ccbf65a1c61.js","/hoops-quiz/_next/static/chunks/472.78d7bd1ae5f4fa8c.js","/hoops-quiz/_next/static/chunks/4bd1b696-f16841d881b1ab58.js","/hoops-quiz/_next/static/chunks/556.5cd1e50a61614e4f.js","/hoops-quiz/_next/static/chunks/705.8410d6e168fbaa43.js","/hoops-quiz/_next/static/chunks/794-d7866cec0bbaffa9.js","/hoops-quiz/_next/static/chunks/874.7db346171891fd6a.js","/hoops-quiz/_next/static/chunks/899.5ce6b3cbad015b59.js","/hoops-quiz/_next/static/chunks/966.1775eb621d8d3e09.js","/hoops-quiz/_next/static/chunks/app/_global-error/page-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/app/_not-found/page-824b35fc41931f9b.js","/hoops-quiz/_next/static/chunks/app/layout-ae8f3c535e67a42f.js","/hoops-quiz/_next/static/chunks/app/manifest.webmanifest/route-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/app/page-267426382554e62d.js","/hoops-quiz/_next/static/chunks/framework-aa4435800187fc26.js","/hoops-quiz/_next/static/chunks/main-ad9ef812c28689e7.js","/hoops-quiz/_next/static/chunks/main-app-86433723d51e0bae.js","/hoops-quiz/_next/static/chunks/next/dist/client/components/builtin/app-error-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/next/dist/client/components/builtin/forbidden-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/next/dist/client/components/builtin/global-error-6ccaf1be4a3ec19c.js","/hoops-quiz/_next/static/chunks/next/dist/client/components/builtin/not-found-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/next/dist/client/components/builtin/unauthorized-94ba12960ff1a4ca.js","/hoops-quiz/_next/static/chunks/polyfills-42372ed130431b0a.js","/hoops-quiz/_next/static/chunks/webpack-96e7ab89014a20cc.js","/hoops-quiz/_next/static/css/14db4cc6184cd17b.css","/hoops-quiz/_next/static/dcMAhAr49S_UPM3gMHMgp/_buildManifest.js","/hoops-quiz/_next/static/dcMAhAr49S_UPM3gMHMgp/_ssgManifest.js","/hoops-quiz/_next/static/media/381aea3a1e0e81a7-s.woff2","/hoops-quiz/_next/static/media/3d265558bc3f678d-s.p.woff2","/hoops-quiz/_next/static/media/470d98c6383ada4d-s.woff2","/hoops-quiz/_next/static/media/7c957829dfa5f850-s.woff2","/hoops-quiz/_next/static/media/c66c3989b8a414b0-s.p.woff2","/hoops-quiz/_next/static/media/d6fa8ec3eb10a5e1-s.woff2","/hoops-quiz/_not-found.html","/hoops-quiz/favicon.ico","/hoops-quiz/file.svg","/hoops-quiz/globe.svg","/hoops-quiz/icons/apple-touch-icon.png","/hoops-quiz/icons/icon-192.png","/hoops-quiz/icons/icon-512.png","/hoops-quiz/icons/icon-maskable-512.png","/hoops-quiz/manifest.webmanifest","/hoops-quiz/next.svg","/hoops-quiz/vercel.svg","/hoops-quiz/window.svg"];
const CACHE = `hoops-quiz-${VERSION}`;
const RUNTIME = "hoops-quiz-runtime"; // Pretendard CDN 같은 외부 파일

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // 페이지 이동: 네트워크 먼저(새 버전 반영), 오프라인이면 캐시된 index.html
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match(new URL("./", self.registration.scope).href)))
    );
    return;
  }

  // 같은 출처 정적 파일: 캐시 먼저
  if (url.origin === self.location.origin) {
    event.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
    return;
  }

  // 외부(폰트 CDN): 캐시 먼저, 없으면 받아서 저장
  event.respondWith(
    caches.open(RUNTIME).then((c) =>
      c.match(req).then((hit) =>
        hit || fetch(req).then((res) => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; })
      )
    )
  );
});
