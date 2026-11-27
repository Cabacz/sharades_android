import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const runtimeErrors = [];
page.on('pageerror', (error) => runtimeErrors.push(error.message));

try {
  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
  await page.locator('#screen-lang').waitFor();
  await page.locator('[data-language-choice="cs"]').click();
  for (let step = 0; step < 5; step++) {
    await page.locator('#screen-tutorial').waitFor();
    await page.locator('[data-tutorial="next"]').click();
  }
  await page.locator('#screen-menu').waitFor();
  assert.match(await page.locator('#app h1').innerText(), /Předveď to\./, 'Czech home screen renders');

  const homeImagesLoaded = await page.locator('.hero-stage img').evaluate(async (img) => {
    await img.decode();
    return img.complete && img.naturalWidth > 0;
  });
  assert.equal(homeImagesLoaded, true, 'Home family illustration loads');

  await page.locator('#langBtn').click();
  assert.match(await page.locator('#app h1').innerText(), /Act it out\./, 'English home screen renders');
  await page.locator('#langBtn').click();

  await page.locator('#helpBtn').click();
  assert.equal(await page.locator('#screen-tutorial .tutorial-dots i').count(), 5, 'Interactive tutorial renders five steps');
  const tutorialImage = page.locator('#screen-tutorial .tutorial-hero img');
  await tutorialImage.evaluate((img) => img.decode());
  assert.ok(await tutorialImage.evaluate((img) => img.naturalWidth > 0), 'Tutorial artwork loads');
  await page.locator('[data-tutorial="skip"]').click();

  await page.locator('[data-screen="players"]').click();
  await page.locator('#playerName').fill('Browser Test');
  await page.locator('[data-action="add-player"]').click();
  assert.equal(await page.locator('.player .name').filter({ hasText: 'Browser Test' }).count(), 1, 'A player can be added');
  await page.locator('[data-action="home"]').click();

  await page.locator('[data-screen="players"]').click();
  await page.locator('[data-screen="avatars"]').click();
  assert.equal(await page.locator('#modal-avatars .avatar-choice').count(), 9, 'Avatar picker renders a 3 by 3 grid');
  await page.locator('[data-pick-avatar="robot"]').click();
  assert.match(await page.locator('#modal-avatars .avatar-choice.selected img').getAttribute('src'), /avatar-sprite-sheet\.webp/, 'Avatar selection uses the character sprite sheet');
  await page.locator('[data-action="home"]').click();

  await page.locator('[data-screen="ai"]').click();
  await page.locator('#aiTopic').fill('Zvířata');
  await page.locator('[data-action="generate-local"]').click();
  assert.equal(await page.locator('[data-generated-index]').count(), 10, 'Local word generator creates the requested number of suggestions');
  await page.locator('[data-action="add-generated"]').click();
  assert.equal(await page.locator('#customText').inputValue().then(v => v.split('\n').filter(Boolean).length), 10, 'Generated suggestions can be added to custom words');
  await page.locator('[data-action="home"]').click();

  await page.locator('[data-screen="stats"]').click();
  await page.locator('[data-action="achievements"]').click();
  assert.equal(await page.locator('.feature-row').count(), 5, 'Achievements screen renders five achievements');
  await page.locator('[data-action="home"]').click();
  await page.locator('[data-screen="settings"]').click();
  await page.locator('[data-action="offline"]').click();
  assert.equal(await page.locator('.feature-row').count(), 3, 'Offline status screen renders its checks');
  await page.locator('[data-action="home"]').click();

  await page.locator('[data-action="setup"]').click();
  await page.locator('[data-category="Zvířata"]').click();
  await page.locator('[data-action="begin"]').click();
  assert.equal(await page.locator('#screen-game').count(), 1, 'The active round screen renders');
  assert.equal(await page.locator('#timeText').innerText(), '60', 'A round starts with the selected timer');
  const sceneImage = await page.locator('.game-scene').evaluate((el) => getComputedStyle(el).backgroundImage);
  assert.match(sceneImage, /game-scene\.webp/, 'The illustrated charades room is applied to the live round');
  const firstCardImage = page.locator('#wordArt');
  await firstCardImage.evaluate((image) => image.decode());
  assert.ok(await firstCardImage.evaluate((image) => image.naturalWidth > 0), 'The current word illustration loads');
  const firstImageSource = await firstCardImage.getAttribute('src');
  await page.locator('[data-action="skip-word"]').click();
  await firstCardImage.evaluate((image) => image.decode());
  assert.notEqual(await firstCardImage.getAttribute('src'), firstImageSource, 'Skipping updates the word illustration');
  assert.ok(await firstCardImage.evaluate((image) => image.naturalWidth > 0), 'The next word illustration loads');
  assert.equal(await page.locator('#wordText').innerText(), '••••••', 'Word is hidden before reveal');
  await page.locator('#revealWord').click();
  assert.notEqual(await page.locator('#wordText').innerText(), '••••••', 'Word reveal works');
  await page.locator('[data-action="correct"]').click();
  assert.equal(await page.locator('.score-row .score').first().innerText(), '1', 'Correct guess increments the team score');

  page.on('dialog', (dialog) => dialog.accept());
  for (let turn = 0; turn < 6; turn++) {
    if (await page.locator('[data-action="end"]').count()) {
      await page.locator('[data-action="end"]').click();
    }
    await page.locator('[data-action="next-turn"]').waitFor();
    if (turn < 5) {
      await page.locator('[data-action="next-turn"]').click();
      await page.locator('[data-action="end"]').waitFor();
    } else {
      await page.locator('[data-action="next-turn"]').click();
    }
  }
  assert.equal(await page.locator('.scoreboard .score-row').count(), 2, 'Final scoreboard renders both teams');
  assert.equal(runtimeErrors.length, 0, `No uncaught browser errors: ${runtimeErrors.join('; ')}`);
  console.log('Interactive browser smoke test passed: language toggle, assets, tutorial, player creation, avatar selection, local word generation, achievements, offline screen, word reveal, scoring, and round progression.');
} finally {
  await browser.close();
}
