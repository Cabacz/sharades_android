import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const read = (p) => fs.readFileSync(p, 'utf8');
const checks = [];
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
  checks.push(message);
};

const html = read('index.html');
const sw = read('service-worker.js');
const app = read('js/app.js');
const css = read('css/style.css');
const cardArt = read('js/card-art.js');

for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const raw = match[1];
  if (/^(?:https?:|#|data:|\/\/)/i.test(raw)) continue;
  const asset = raw.split(/[?#]/)[0].replace(/^\.\//, '');
  assert(fs.existsSync(asset), `index.html asset exists: ${asset}`);
}

const cached = [...sw.matchAll(/['"]\.\/?([^'"]+)['"]/g)]
  .map((m) => m[1])
  .map((p) => p.split(/[?#]/)[0])
  .filter((p) => /^(index\.html|css\/|js\/|manifest\.webmanifest|assets\/)/.test(p));
for (const asset of new Set(cached)) {
  assert(fs.existsSync(asset), `service worker asset exists: ${asset}`);
}

const sandbox = { window: {} };
vm.runInNewContext(read('js/words.js'), sandbox);
vm.runInNewContext(read('js/card-art.js'), sandbox);
const words = sandbox.window.SHARADES_WORDS;
assert(!!words?.cs && !!words?.en, 'Czech and English dictionaries are present');
for (const lang of ['cs', 'en']) {
  const categories = Object.entries(words[lang]);
  assert(categories.length >= 7, `${lang} has at least 7 word categories`);
  const count = categories.reduce((sum, [, entries]) => sum + entries.length, 0);
  assert(count >= 100, `${lang} has at least 100 words (found ${count})`);
  assert(categories.every(([, entries]) => Array.isArray(entries) && entries.every((w) => typeof w === 'string' && w.trim())), `${lang} dictionary entries are non-empty strings`);
  let illustrated = 0;
  for (const [category, entries] of categories) {
    const artCategory = lang === 'en' ? ({Animals:'Zvířata',Jobs:'Povolání',Sports:'Sport','Movies & Fairy Tales':'Filmy a pohádky',Objects:'Předměty',Actions:'Činnosti',Food:'Jídlo',Nature:'Příroda',Music:'Hudba',Places:'Místa'})[category] : category;
    const motifs = sandbox.window.SHARADES_CARD_ART.art[artCategory] || [];
    assert(motifs.length === entries.length, `${lang} category artwork count matches ${category}`);
    for (const [index, word] of entries.entries()) {
      const src = sandbox.window.SHARADES_CARD_ART.imageFor(lang, category, word);
      assert(src.startsWith('data:image/svg+xml'), `${lang} card illustration exists: ${word}`);
      assert(motifs[index] && motifs[index] !== '✨', `${lang} word has a category-matched image motif: ${word}`);
      illustrated++;
    }
  }
  assert(illustrated === count, `${lang} all ${count} dictionary words have an illustration`);
  const json = JSON.parse(read(`data/words_${lang}.json`));
  assert(JSON.stringify(json) === JSON.stringify(words[lang]), `${lang} JSON dictionary matches the runtime dictionary`);
}
for (const key of ['beginGame', 'nextTurn', 'finishTurn', 'finishGame', 'renderGame']) {
  assert(app.includes(`function ${key}`) || app.includes(`${key}(){`), `gameplay function exists: ${key}`);
}
assert(app.includes("round:'Tah'") && app.includes("round:'Turn'"), 'round label is translated in both languages');
assert(app.includes('tutorial-hero') && css.includes('.tutorial-hero'), 'interactive illustrated tutorial has matching styles');
assert(html.includes('js/app.js') && html.includes('js/words.js') && html.includes('service-worker.js'), 'app scripts and offline worker are wired in HTML');
assert(html.includes('js/card-art.js') && sw.includes('./js/card-art.js'), 'card illustration module is wired and cached offline');
assert(html.includes('js/generator.js') && sw.includes('./js/generator.js'), 'offline generator module is wired and cached');
assert(sw.includes('./data/words_cs.json') && sw.includes('./data/words_en.json'), 'both offline dictionary JSON files are cached');
for (const asset of ['assets/characters/avatar-sprite-sheet.webp','assets/characters/family-hero.webp','assets/backgrounds/game-scene.webp','assets/backgrounds/game-scene-clean.webp','assets/backgrounds/neon-grid.svg']) assert(fs.existsSync(asset), `visual asset exists: ${asset}`);
for (const screen of ['screen-lang','screen-tutorial','screen-menu','screen-categories','screen-game-config','screen-game','screen-results','screen-players','modal-avatars','screen-stats']) assert(app.includes(`id="${screen}"`), `requested UI screen exists: ${screen}`);
assert(app.includes('data-language-choice') && app.includes('renderTutorialScreen'), 'language onboarding leads into interactive tutorial');
assert(app.includes('avatar-grid') && app.includes('avatarIds=[\'man\',\'woman\',\'boy\',\'girl\',\'robot\',\'cat\',\'dog\',\'hero\',\'wizard\']'), 'avatar picker uses a nine-item grid');
assert(app.includes('SHARADES_GENERATOR.suggest') && cardArt.includes('imageFor'), 'game words and generator use local visual and dictionary services');
console.log(`Sharades validation passed: ${checks.length} checks.\n- ${checks.join('\n- ')}`);
