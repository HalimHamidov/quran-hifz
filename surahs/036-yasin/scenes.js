import {partScenes, ayahScenes} from './scene-data.js?v=1.0.0.36';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let generation = 0;
const playing = new Map();

function stopScene(figure) {
  const button = figure.querySelector('[data-motion]');
  if (!button) return;
  button.dataset.request = '';
  playing.get(figure)?.();
  playing.delete(figure);
  button.setAttribute('aria-pressed', 'false');
  button.textContent = 'Оживить';
}

export function stopScenes(root) {
  root.querySelectorAll('.hifz-scene').forEach(stopScene);
}

const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function imagePath(kind, number) {
  const folder = kind === 'part' ? '' : 'ayah/';
  return '../../assets/images/yasin/' + folder + String(number).padStart(2, '0') + '.webp?v=36';
}
export function ayahTile(number) {
  const description = escape(ayahScenes[number - 1][0]);
  return `<button type="button" data-action="ayah" data-value="${number}" aria-label="Учить аят 36:${number}. ${description}">
    <img width="360" height="180" src="${imagePath('ayah',number)}" alt="" loading="lazy" decoding="async">
    <span>36:${number}</span></button>`;
}
export function sceneHTML(kind, number, id) {
  const [alt, question, x, y, motion] = (kind === 'part' ? partScenes : ayahScenes)[number - 1];
  const path = imagePath(kind,number);
  return `<figure class="hifz-scene" data-effect="${motion}">
    <div class="scene-frame"><img src="${path}" alt="${escape(alt)}" width="900" height="450" loading="lazy" decoding="async">
    <button class="scene-pin" type="button" style="left:${x}%;top:${y}%" data-scene-hint aria-label="Подсказка по детали кадра" aria-controls="${id}-hint" aria-expanded="false"><span aria-hidden="true"></span></button></div>
    <div class="scene-tools"><button type="button" data-motion aria-pressed="false"${reduced.matches ? ' disabled' : ''}>Оживить</button>
    <button type="button" data-scene-hint aria-controls="${id}-hint" aria-expanded="false">Подсказка</button></div>
    <figcaption class="scene-hint" id="${id}-hint" hidden>${escape(question)}</figcaption></figure>`;
}

reduced.addEventListener('change', () => {
  document.querySelectorAll('[data-motion]').forEach(button => {
    if (reduced.matches) stopScene(button.closest('figure'));
    button.disabled = reduced.matches;
  });
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopScenes(document);
});

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-scene-hint], [data-motion]');
  if (!button) return;
  const figure = button.closest('figure');
  if (button.hasAttribute('data-scene-hint')) {
    const hint = figure.querySelector('.scene-hint');
    const open = hint.hidden;
    hint.hidden = !open;
    figure.querySelectorAll('[data-scene-hint]').forEach(b => b.setAttribute('aria-expanded', String(open)));
    if (open) figure.dispatchEvent(new CustomEvent('scenehint', {bubbles:true}));
    return;
  }
  if (button.dataset.request) { stopScene(figure); return; }
  if (reduced.matches) return;
  const token = String(++generation);
  button.dataset.request = token;
  button.setAttribute('aria-pressed','true');
  button.textContent = 'Остановить';
  try {
    const {animateScene} = await import('./scene-motion.js?v=1.0.0.36');
    if (!figure.isConnected || button.dataset.request !== token || reduced.matches) return;
    playing.set(figure, animateScene(figure, () => stopScene(figure)));
  } catch {
    stopScene(figure);
  }
});
