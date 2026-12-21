// Run with Playwright installed. Pass BASE to exercise an existing deployment.
const assert = require('node:assert/strict');
const engine = process.env.ENGINE || 'chromium';
const { [engine]: browserType } = require('playwright');
const base = process.env.BASE || 'http://127.0.0.1:8147/';
(async () => {
  const browser = await browserType.launch({ executablePath: process.env.BROWSER_PATH || undefined });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.setDefaultTimeout(10000);
    const click = (s) => page.locator(s).first().click();
    const check = async (id) => {
      await page.waitForSelector('.win.active[data-id="' + id + '"]');
    };
    await page.goto(base, { timeout: 30000 });
    await click('#hints');
    assert.equal(await page.locator('.show-hints .hot').count(), 21);
    await click('#hints');
    for (const spot of [
      'Switch the lamp',
      'Switch the lamp',
      'Play the radio',
      'Pause the radio',
      'A sleepy visitor',
      'Coffee break',
    ]) {
      await click('.hot[aria-label="' + spot + '"]');
    }
    assert.match(await page.locator('#secrets').textContent(), /2 \/ 6/);
    await click('.hot[aria-label^="MIRR"]');
    await check('projects');
    assert.equal(await page.locator('.detail h2').textContent(), 'MIRR');
    await click('#back');
    await click('#power');
    await check('welcome');
    await click('.welcome-actions [data-open=projects]');
    await check('projects');
    const ids = await page
      .locator('[data-project]')
      .evaluateAll((els) => els.map((e) => e.dataset.project));
    assert.equal(ids.length, 10);
    for (const id of ids) {
      await click('[data-project="' + id + '"]');
      assert.ok((await page.locator('.detail a').count()) > 0);
      await click('.toolbar [data-open=projects]');
    }
    await click('.toolbar [data-open=hackathons]');
    await check('hackathons');
    assert.equal(await page.locator('.active [data-project]').count(), 4);
    await click('.win.active .min');
    await check('projects');
    await click('[data-task=hackathons]');
    await check('hackathons');
    await click('.win.active .max');
    assert.equal(await page.locator('.win.full').count(), 1);
    await click('.win.active .max');
    await click('.win.active .close');
    await click('.win.active .close');
    await click('#expand');
    await page.waitForSelector('body.wide');
    await click('#theme');
    assert.equal(await page.locator('#display').getAttribute('data-sky'), 'sunset');
    await click('#expand');
    await click('#start');
    await click('#start-menu [data-open=resume]');
    await check('resume');
    const [pdf] = await Promise.all([page.waitForEvent('download'), click('.win [download]')]);
    assert.equal(pdf.suggestedFilename(), 'Shikhar-Yadav-Resume.pdf');
    assert.equal(await pdf.failure(), null);
    await click('.win.active .close');
    await click('#icons [data-open=terminal]');
    await check('terminal');
    await page.locator('#cmd').fill('whoami');
    await page.keyboard.press('Enter');
    assert.match(await page.locator('.console pre').textContent(), /Shikhar Yadav/);
    await page.locator('#cmd').fill('contact');
    await page.keyboard.press('Enter');
    await check('contact');
    assert.match(await page.locator('.contact a').first().getAttribute('href'), /^mailto:/);
    await click('#back');
    await click('#skip');
    await check('welcome');
    await click('.win .close');
    await click('#icons [data-open=music]');
    await check('music');
    await click('[data-audio=play]');
    await page.waitForSelector('body.music-on');
    await click('[data-audio="1"]');
    assert.equal(await page.locator('.song-title').textContent(), 'Late Compile');
    await click('[data-audio=play]');
    await click('.win .close');
    await click('#icons [data-open=game]');
    await check('game');
    await click('.board button');
    assert.equal(await page.locator('.board img').count(), 1);
    await click('[data-new]');
    assert.equal(await page.locator('.board img').count(), 0);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await page.waitForSelector('body.idle');
    for (const [width, height] of [
      [320, 568],
      [375, 812],
      [844, 390],
      [768, 1024],
      [1024, 768],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(180);
      await click('#skip');
      await check('welcome');
      const bad = await page.evaluate(() => {
        const result = [];
        for (const id of [
          'welcome',
          'about',
          'resume',
          'projects',
          'hackathons',
          'contact',
          'game',
          'music',
          'terminal',
        ]) {
          xp.open(id);
          const box = document.querySelector('.win.active .inside'),
            r = box.getBoundingClientRect();
          if (
            box.scrollWidth - box.clientWidth > 2 ||
            r.left < -1 ||
            r.right > innerWidth + 1 ||
            r.bottom > innerHeight + 1 ||
            r.y < 0
          )
            result.push([id, box.scrollWidth - box.clientWidth, r.toJSON()]);
          document.querySelector('.win.active .close').click();
        }
        return result;
      });
      assert.deepEqual(bad, [], width + 'px overflow ' + JSON.stringify(bad));
      await click('#back');
    }
    const response = await page.request.get(base + 'assets/Shikhar-Yadav-Resume.pdf');
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /pdf/);
    await page.goto(base + '#mirr');
    await check('projects');
    await page.reload();
    await check('projects');
    assert.equal(await page.locator('.detail h2').textContent(), 'MIRR');
    assert.deepEqual(errors, []);
    console.log(
      'PASS ' +
        engine +
        ' · 10 projects, 4 hackathons, PDF, window controls, apps, six viewports, deep links',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
