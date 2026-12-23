#!/usr/bin/env node
// Print the ARIA snapshot of a page (optionally after some steps), for choosing locators
// when the Playwright MCP browser is not available.
//
// Run from the project root, which must have @playwright/test (or playwright) installed:
//   node aria-snapshot.mjs <url> [--click "role:name"]... [--fill "label=value"]...
//                                [--press Key] [--wait-url "substring"] [--selector "css"] [--headed]
// Steps run in the order given. Examples:
//   node aria-snapshot.mjs https://demo.playwright.dev/todomvc --fill "What needs to be done?=milk" --press Enter
//   node aria-snapshot.mjs https://example.com --click "button:Accept all" --selector main

import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(path.join(process.cwd(), 'noop.js'));
let chromium;
for (const mod of ['@playwright/test', 'playwright']) {
  try { ({ chromium } = require(mod)); break; } catch {}
}
if (!chromium) {
  console.error('Playwright not found in ' + process.cwd() + '. Run: npm i -D @playwright/test && npx playwright install chromium');
  process.exit(2);
}

const args = process.argv.slice(2);
const url = args.shift();
if (!url) { console.error('usage: aria-snapshot.mjs <url> [steps...]'); process.exit(2); }

const steps = [];
let selector = 'body';
let headed = false;
while (args.length) {
  const flag = args.shift();
  if (flag === '--headed') { headed = true; continue; }
  const val = args.shift();
  if (flag === '--selector') selector = val;
  else steps.push([flag, val]);
}

const browser = await chromium.launch({ headless: !headed });
const page = await browser.newPage();
try {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  for (const [flag, val] of steps) {
    if (flag === '--click') {
      const i = val.indexOf(':');
      const role = val.slice(0, i), name = val.slice(i + 1);
      await page.getByRole(role, { name }).first().click();
    } else if (flag === '--fill') {
      const i = val.indexOf('=');
      const label = val.slice(0, i), value = val.slice(i + 1);
      const byLabel = page.getByLabel(label);
      const target = (await byLabel.count()) ? byLabel : page.getByPlaceholder(label);
      await target.first().fill(value);
    } else if (flag === '--press') {
      await page.keyboard.press(val);
    } else if (flag === '--wait-url') {
      await page.waitForURL((u) => u.href.includes(val));
    } else {
      throw new Error('unknown flag ' + flag);
    }
    await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {});
  }
  console.log('# URL: ' + page.url());
  console.log('# Title: ' + (await page.title()));
  const frames = page.frames().filter((f) => f !== page.mainFrame()).map((f) => f.url()).filter(Boolean);
  if (frames.length) console.log('# Iframes (content not shown below): ' + frames.join(', '));
  console.log(await page.locator(selector).first().ariaSnapshot());
} catch (e) {
  console.error('Step failed: ' + e.message);
  console.log('# URL: ' + page.url());
  console.log(await page.locator('body').ariaSnapshot().catch(() => ''));
  process.exitCode = 1;
} finally {
  await browser.close();
}
