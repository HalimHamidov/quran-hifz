(() => {
  const study = document.querySelector('#study');
  const list = study.querySelector('#list');
  const practice = study.querySelector('#practice');
  const whole = study.querySelector('#whole');
  const cards = [...list.querySelectorAll('.phrase')];
  const modes = study.querySelectorAll('[data-mode]');
  const languages = study.querySelectorAll('[data-lang]');
  const pronunciation = document.querySelector('#pronunciation');
  const question = document.querySelector('#question');
  const number = document.querySelector('#number');
  const answer = document.querySelector('#answer');
  const prev = document.querySelector('#prev');
  const next = document.querySelector('#next');
  let current = 0;

  // Keep one source for both study and continuous reading.
  const chapters = [...list.querySelectorAll('.chapter')];
  for (const template of cards[0].querySelectorAll('.words p')) {
    const selector = template.lang ? 'p[lang="' + template.lang + '"]' : 'p.pron';
    const paragraph = template.cloneNode(false);
    paragraph.textContent = chapters.map(group => [...group.querySelectorAll(selector)]
      .map(line => line.textContent.replace(/…$/, '')).join(' ')
    ).join(template.lang === 'ar' ? ' ' : '\n\n');
    whole.append(paragraph);
  }

  function setLanguage(lang) {
    study.dataset.language = lang;
    for (const button of languages) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    }
  }

  function reveal(open) {
    question.querySelector('.words').hidden = !open;
    answer.textContent = open ? 'Скрыть фразу' : 'Показать фразу';
    answer.setAttribute('aria-expanded', String(open));
  }

  function showCard(index) {
    current = index;
    number.selectedIndex = index;
    const card = cards[index].cloneNode(true);
    card.removeAttribute('id');
    card.querySelector('img').loading = 'eager';
    question.replaceChildren(card);
    reveal(false);
    prev.disabled = index === 0;
    next.disabled = index === cards.length - 1;
  }

  function setMode(mode) {
    for (const button of modes) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
    list.hidden = mode !== 'list';
    practice.hidden = mode !== 'recall';
    whole.hidden = mode !== 'whole';
    if (!practice.hidden) showCard(current);
  }

  cards.forEach((_, i) => number.add(new Option(String(i + 1), String(i))));
  number.addEventListener('change', () => showCard(number.selectedIndex));
  prev.addEventListener('click', () => showCard(current - 1));
  next.addEventListener('click', () => showCard(current + 1));
  answer.addEventListener('click', () => reveal(answer.getAttribute('aria-expanded') !== 'true'));
  function syncPronunciation() {
    study.classList.toggle('show-pron', pronunciation.checked);
  }
  pronunciation.addEventListener('change', syncPronunciation);
  for (const button of languages) {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  }
  for (const button of modes) {
    button.addEventListener('click', () => setMode(button.dataset.mode));
  }
  setLanguage('ru');
  syncPronunciation();
  study.classList.add('enhanced');
  study.querySelector('.tools').hidden = false;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../../service-worker.js').catch(() => {
      // Direct online reading remains available without a service worker.
    });
  }
})();
