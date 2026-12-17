'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const file = pathToFileURL(path.resolve(__dirname, '../index.html')).href;

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    // A new, isolated browser context leaves the player's own saved run alone.
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.setDefaultTimeout(6500);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('dialog', d => d.accept());
    const read = () => page.evaluate(() => window.gameState());
    const button = (action, index) => page.locator(
      '[data-a="' + action + '"]' + (index == null ? '' : '[data-i="' + index + '"]') + ':visible'
    );
    async function settle(phase) {
      await page.waitForFunction(expected => window.gameState?.().phase === expected, phase);
      if (!(await page.locator('body.still').count())) await page.waitForTimeout(550);
      assert.deepEqual(errors, []);
      return read();
    }
    async function click(action, index) {
      await button(action, index).click();
      if (!(await page.locator('body.still').count())) await page.waitForTimeout(550);
    }

    await page.goto(file);
    const first = await settle('battle');
    assert.equal(first.run.stage, 1);
    assert.equal(first.s.turn, 1);
    assert.deepEqual(first.s.hand, ['slash', 'guard', 'twin', 'wisp', 'cleave']);
    assert.equal(await button('play').count(), 5);
    // Heavy hit applies vulnerability before the two slashes, leaving 10 HP.
    await click('play', 4);
    assert.equal((await read()).s.energy, 1);
    await click('play', 2);
    assert.equal((await read()).s.enemyHp, 10);
    await click('end');
    const second = await read();
    assert.equal(second.s.turn, 2);
    assert.equal(second.s.hp, first.s.hp - 8);
    const slash = second.s.hand.indexOf('slash');
    assert.ok(slash >= 0);
    await click('play', slash);
    await settle('reward');
    assert.equal(await button('reward').count(), 3);
    await click('reward', 0);
    const pathState = await settle('path');
    assert.equal(pathState.run.deck.length, first.run.deck.length + 1);
    console.log('PASS opening battle and card reward');

    await click('event');
    await settle('event');
    const option = button('choose').and(page.locator(':not(:disabled):not([aria-disabled="true"])')).last();
    const idx = await option.getAttribute('data-i');
    assert.match(idx, /^\d+$/);
    await click('choose', idx);
    const saved = await settle('result');
    assert.equal(saved.run.settled.length, 1);
    await page.reload();
    const restored = await settle('result');
    for (const key of ['stage', 'hp', 'maxHp', 'gold', 'deck', 'relics', 'seen', 'settled']) {
      assert.deepEqual(restored.run[key], saved.run[key], 'Saved field changed on reload: ' + key);
    }
    await click('next');
    const stage2 = await settle('battle');
    assert.equal(stage2.run.stage, 2);
    assert.equal(stage2.s.turn, 1);
    assert.equal(stage2.s.hp, saved.run.hp);
    assert.equal(stage2.s.hand.length + stage2.s.draw.length, saved.run.deck.length);
    console.log('PASS story, save/reload, second stage');

    let state = stage2;
    for (let i = 0; i < 40 && state.phase === 'battle'; i++) {
      const turn = state.s.turn;
      await click('end');
      await page.waitForFunction(previous => {
        const { phase, s } = window.gameState();
        return phase === 'loss' || s?.turn === previous + 1;
      }, turn);
      state = await read();
      assert.deepEqual(errors, []);
    }
    assert.equal(state.phase, 'loss');
    await click('restart');
    const fresh = await settle('battle');
    assert.equal(fresh.run.stage, 1);
    assert.equal(fresh.s.turn, 1);
    assert.equal(fresh.s.hp, first.s.hp);
    assert.deepEqual(fresh.run.deck, first.run.deck);
    assert.deepEqual(fresh.s.hand, first.s.hand);
    assert.equal(fresh.run.settled?.length ?? 0, 0);
    assert.deepEqual(errors, []);
    console.log('PASS defeat and restart, no browser errors');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
