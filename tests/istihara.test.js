import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const page = new URL('../topics/istihara/index.html', import.meta.url);
const html = readFileSync(page, 'utf8');
const cards = [...html.matchAll(/<article id="phrase-(\d+)"[^>]*>([\s\S]+?)<\/article>/g)];
const digest = value => createHash('sha256').update(value).digest('hex');

test('Istikhara cards preserve the complete Arabic wording and both translations', () => {
  assert.equal(cards.length, 17);
  const lines = cards.map(([, id, card], i) => {
    assert.equal(Number(id), i + 1);
    for (const language of ['ru', 'tg']) {
      assert.ok(card.includes('class="meaning" lang="' + language + '">'));
    }
    assert.match(card, /<p class="pron">[^<]+<\/p>/);
    return card.match(/<p class="arabic" lang="ar" dir="rtl">([^<]+)<\/p>/)[1];
  });
  // Text from the Arabic-only section on ummah.su/dua/istihara, including vowel marks.
  assert.equal(digest(lines.join(' ')), 'f4cbe429497ce2998840680edba7e41921ea0e1902906100d2abb85cb07bca40');
});

test('All 17 scenes and the cover are distinct, linked and included in the offline cache', () => {
  const worker = readFileSync(new URL('../../service-worker.js', page), 'utf8');
  const core = runInNewContext(worker + '\nCORE', { self: {addEventListener() {}} });
  const images = [...html.matchAll(/<img src="([^"]+)" alt="([^"]*)"/g)];
  assert.equal(images.length, 18);
  const seen = new Set();
  for (const [index, [, path, alt]] of images.entries()) {
    const file = new URL(path, page);
    if (index) assert.ok(alt);
    assert.ok(core.includes(path.replace('../../', '')), path);
    const bytes = readFileSync(file);
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    seen.add(digest(bytes));
  }
  assert.equal(seen.size, images.length);
  for (const path of html.matchAll(/(?:href|src)="(page\.[^"]+)"/g)) {
    assert.ok(core.includes('topics/istihara/' + path[1]));
  }
});

test('Both mentions of the matter have the same labelled example outside the prayer', () => {
  const slots = cards.filter(([, , card]) => card.includes('class="example"'));
  assert.deepEqual(slots.map(([, id]) => id), ['7', '12']);
  const examples = slots.map(([, , card]) => {
    assert.match(card, /هَذَا الأَمْرَ<\/p>/);
    const example = card.match(/<aside class="example"[^>]*>([\s\S]+?)<\/aside>/)[1];
    assert.match(example, /Пример · замените своим делом/);
    assert.match(example, /Мисол/);
    assert.match(example, /<bdi lang="ar" dir="rtl">شِرَاءَ هَذَا الْبَيْتِ بِقَرْضٍ عَقَارِيٍّ<\/bdi>/);
    assert.ok(example.includes('<span class="pron">Шираа’а һааза-ль-байти биқардин ‘ақаариййин</span>'));
    assert.ok(example.includes('<span lang="ru">Покупка этого дома в ипотеку</span>'));
    assert.ok(example.includes('<span lang="tg">Харидани ин хона бо қарзи ипотекӣ</span>'));
    return example;
  });
  assert.equal(examples[0], examples[1]);
  assert.ok(html.includes('id="include-example" checked'));
});
