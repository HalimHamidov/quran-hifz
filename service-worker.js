const CACHE = 'quran-hifz-shell-v45';
const CORE = ['assets/images/ayat-al-kursi/part-01.webp','assets/images/ayat-al-kursi/part-02.webp','assets/images/ayat-al-kursi/part-03-earth.webp','assets/images/ayat-al-kursi/part-04.webp','assets/images/ayat-al-kursi/part-05.webp','assets/images/ayat-al-kursi/part-06.webp','assets/images/ayat-al-kursi/part-07-symbol.webp','assets/images/ayat-al-kursi/part-08-preservation.webp','assets/images/ayat-al-kursi/part-09.webp','./','index.html','manifest.webmanifest','assets/css/main.css',
  'assets/js/app.js','assets/js/app.js?v=1.0.0.6','assets/js/progress.js','assets/js/hifz.js','assets/js/murajaah.js',
  'assets/js/arabic.js','assets/js/audio.js','assets/js/history.js','assets/js/parts.js','assets/fonts/Amiri-Regular.ttf',
  'assets/icons/icon.svg','assets/images/dawn.svg','assets/images/path.svg','assets/images/moon.svg',
  'assets/images/balance.svg','assets/images/book.svg',
  'data/ayahs.json','data/surahs.json','data/revelation-order.json','data/historical-events.json',
  'data/translations.json','data/sources.json','data/al-alaq.json','data/al-alaq.json?v=1.0.0.6','data/al-alaq-translation.json','data/al-alaq-translation.json?v=1.0.0.6',
  'surahs/096-al-alaq/','surahs/096-al-alaq/index.html',
  'surahs/096-al-alaq/page.css?v=1.0.0.6','surahs/096-al-alaq/page.js?v=1.0.0.6',
  'assets/images/al-alaq-hira.webp','assets/images/al-alaq-wealth.webp','assets/images/al-alaq-prayer.webp',
  'assets/images/al-alaq-warning.webp','assets/images/al-alaq-closeness.webp',
  'assets/images/al-alaq/ayah-01.webp','assets/images/al-alaq/ayah-02.webp','assets/images/al-alaq/ayah-03.webp','assets/images/al-alaq/ayah-04.webp','assets/images/al-alaq/ayah-05.webp','assets/images/al-alaq/ayah-06.webp','assets/images/al-alaq/ayah-07.webp','assets/images/al-alaq/ayah-08.webp','assets/images/al-alaq/ayah-09.webp','assets/images/al-alaq/ayah-10.webp','assets/images/al-alaq/ayah-11.webp','assets/images/al-alaq/ayah-12.webp','assets/images/al-alaq/ayah-13.webp','assets/images/al-alaq/ayah-14.webp','assets/images/al-alaq/ayah-15.webp','assets/images/al-alaq/ayah-16.webp','assets/images/al-alaq/ayah-17.webp','assets/images/al-alaq/ayah-18.webp','assets/images/al-alaq/ayah-19.webp'];
CORE.push('data/al-muddassir-language.json?v=1.0.0.18','assets/fonts/ScheherazadeNew-Regular.ttf','assets/css/quran-readable.css?v=1.0.0.10',
  'assets/js/app.js?v=1.0.0.12','assets/js/arabic.js?v=1.0.0.10','surahs/074-al-muddassir/','surahs/074-al-muddassir/index.html',
  'surahs/074-al-muddassir/page.css?v=1.0.0.20','surahs/074-al-muddassir/page.js?v=1.0.0.20',
  'data/al-muddassir.json?v=1.0.0.20','data/al-muddassir-tafsir.json?v=1.0.0.10',
  ...Array.from({length:10},(_,i)=>`assets/images/al-muddassir/ayah-${String(i+1).padStart(2,'0')}.webp`));
CORE.push('data/al-muzzammil.json','assets/js/app.js?v=1.0.0.22',
  'surahs/073-al-muzzammil/','surahs/073-al-muzzammil/index.html',
  'surahs/073-al-muzzammil/page.css?v=1.0.0.25','surahs/073-al-muzzammil/page.js?v=1.0.0.26',
  'surahs/073-al-muzzammil/language.js?v=1.0.0.24','data/al-muzzammil-language.json','data/al-muzzammil-tajik.json',
  ...Array.from({length:5},(_,i)=>`assets/images/al-muzzammil/ayah-${String(i+1).padStart(2,'0')}.webp`));
CORE.push('assets/js/app.js?v=1.0.0.25','assets/js/study-cards.js?v=1.0.0.26',
  'assets/js/language-cards.js?v=1.0.0.25','assets/css/ayah-cards.css?v=1.0.0.25',
  'data/al-qalam.json','data/al-qalam-language.json','data/al-qalam-tajik.json',
  'surahs/068-al-qalam/','surahs/068-al-qalam/index.html',
  'surahs/068-al-qalam/page.css?v=1.0.0.25','surahs/068-al-qalam/page.js?v=1.0.0.26',
  ...Array.from({length:7},(_,i)=>`assets/images/al-qalam/ayah-${String(i+1).padStart(2,'0')}.webp`));
CORE.push('surahs/002-ayat-al-kursi/ayat-al-kursi-a4.pdf','surahs/002-ayat-al-kursi/','surahs/002-ayat-al-kursi/index.html','surahs/002-ayat-al-kursi/page.css?v=1.0.0.34','surahs/002-ayat-al-kursi/page.js?v=1.0.0.32','assets/images/ayat-al-kursi-landscape.svg','data/ayat-al-kursi-study.json');
CORE.push('assets/images/ayat-al-kursi/sky-earth.webp','assets/images/ayat-al-kursi/permission.webp','assets/images/ayat-al-kursi/learning.webp');
CORE.push('assets/js/app.js?v=1.0.0.33','topics/janaza/','topics/janaza/index.html','topics/janaza/page.css?v=1.0.0.34','assets/images/janaza/janaza-cover.webp','assets/images/janaza/plaque-khok.jpg','assets/images/janaza/plaque-prayer.jpg','assets/images/janaza/plaque-advice.jpg');
// Yasin media stays lazy; visited WebP files enter the normal runtime cache.
CORE.push('assets/js/app.js?v=1.0.0.35','surahs/036-yasin/','surahs/036-yasin/index.html',
  'surahs/036-yasin/page.css?v=1.0.0.36','surahs/036-yasin/page.js?v=1.0.0.36',
  'surahs/036-yasin/scenes.js?v=1.0.0.36','surahs/036-yasin/scene-data.js?v=1.0.0.36',
  'surahs/036-yasin/model.js?v=1.0.0.35','data/yasin-study.json?v=1.0.0.35');
CORE.push('topics/','topics/index.html','topics/names/page.css');
CORE.push('topics/istihara/','topics/istihara/index.html',
  'topics/istihara/page.css?v=1.0.0.44','topics/istihara/page.js?v=1.0.0.44',
  ...Array.from({length:18},(_,i)=>`assets/images/istihara/${String(i).padStart(2,'0')}.webp`));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...new Set(CORE.map(path=>new URL(path,self.registration.scope).href))])));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('quran-hifz-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname)||url.pathname.includes('/legacy/'))return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}
    return response;
  }).catch(async()=>{
    const cached=await caches.match(event.request);if(cached)return cached;
    if(event.request.mode==='navigate')return caches.match(new URL('index.html',scope).href);
    return Response.error();
  }));
});
