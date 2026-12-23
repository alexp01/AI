# Playwright patterns (TypeScript)

Contents
1. Minimal project setup
2. Basic spec shape
3. Cookie / consent banners
4. Iframes (players, consent managers, payment forms)
5. Waiting on network instead of sleeping
6. Authentication with storageState
7. Video player checks
8. Page objects (when the project uses them)
9. New tabs and popups
10. Mocking / stubbing network
11. Useful commands

---

## 1. Minimal project setup

```bash
npm init -y
npm i -D @playwright/test
npx playwright install chromium
```

`playwright.config.ts`:

```ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.BASE_URL ?? 'https://example.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

Add to `package.json` scripts: `"test:e2e": "playwright test"`. If the project uses TypeScript strictly, `@types/node` may be needed for `process.env`.

## 2. Basic spec shape

```ts
import { test, expect } from '@playwright/test';

test.describe('Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows results for a known query', async ({ page }) => {
    await test.step('search for "football"', async () => {
      await page.getByRole('searchbox', { name: 'Search' }).fill('football');
      await page.keyboard.press('Enter');
    });

    await test.step('results page lists videos', async () => {
      await expect(page).toHaveURL(/search\/football/);
      await expect(page.getByRole('heading', { name: /football/i })).toBeVisible();
      await expect(page.getByRole('article').first()).toBeVisible();
    });
  });
});
```

## 3. Cookie / consent banners

Accept once per test in a `beforeEach`, or register a handler that fires whenever the banner shows up (good when it appears at unpredictable times):

```ts
test.beforeEach(async ({ page }) => {
  await page.addLocatorHandler(
    page.getByRole('button', { name: /accept|agree|tout accepter/i }),
    async (button) => { await button.click(); },
  );
  await page.goto('/');
});
```

If the banner lives in an iframe (common with consent managers), target the frame:

```ts
const consent = page.frameLocator('iframe[title*="consent" i]');
await consent.getByRole('button', { name: /accept/i }).click();
```

Faster alternative for many tests: set the consent cookie in `storageState` or with `context.addCookies` — but only if you saw the real cookie name/value in the browser (`browser_evaluate` → `document.cookie`).

## 4. Iframes

```ts
const player = page.frameLocator('iframe[src*="player"]');
await player.getByRole('button', { name: 'Play' }).click();
```

Use `page.frameLocator(...)` (or `locator.contentFrame()`) — locators in the main page cannot see inside iframes, which is a frequent reason a visible element "can't be found".

## 5. Waiting on network instead of sleeping

```ts
const responsePromise = page.waitForResponse(
  (r) => r.url().includes('/api/search') && r.status() === 200,
);
await page.getByRole('button', { name: 'Search' }).click();
await responsePromise;
```

Start waiting **before** the action that triggers the request. For navigation: `await page.waitForURL('**/results**')` or `await expect(page).toHaveURL(...)`.

## 6. Authentication with storageState

Log in once in a setup project, reuse the state everywhere.

`tests/auth.setup.ts`:

```ts
import { test as setup, expect } from '@playwright/test';

const authFile = 'playwright/.auth/user.json';

setup('authenticate', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.E2E_USER!);
  await page.getByLabel('Password').fill(process.env.E2E_PASSWORD!);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('button', { name: /account|profile/i })).toBeVisible();
  await page.context().storageState({ path: authFile });
});
```

Config:

```ts
projects: [
  { name: 'setup', testMatch: /.*\.setup\.ts/ },
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
    dependencies: ['setup'],
  },
],
```

Add `playwright/.auth/` to `.gitignore`.

## 7. Video player checks

A visible `<video>` element doesn't prove playback. Check that time advances:

```ts
const video = page.locator('video').first();          // or frameLocator(...).locator('video')
await expect(video).toBeVisible();
await expect.poll(
  () => video.evaluate((v: HTMLVideoElement) => v.currentTime),
  { timeout: 20_000, message: 'video should start playing' },
).toBeGreaterThan(1);
expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
```

Autoplay may be blocked or preceded by an ad — check in the browser what actually happens, and mute if needed (`v.muted = true`) before asserting.

## 8. Page objects

Only when the project already uses them or several tests drive the same page.

```ts
// tests/pages/login-page.ts
import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Log in' });
    this.error = page.getByRole('alert');
  }

  async goto() { await this.page.goto('/login'); }

  async login(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }
}
```

Keep assertions in the spec, not in the page object, so the test reads as the scenario.

## 9. New tabs and popups

```ts
const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Open in new tab' }).click();
const popup = await popupPromise;
await expect(popup).toHaveURL(/target/);
```

## 10. Mocking / stubbing network

Useful for error states that are hard to reproduce live:

```ts
await page.route('**/api/search**', (route) =>
  route.fulfill({ status: 500, body: 'boom' }),
);
await page.goto('/search?q=x');
await expect(page.getByText(/something went wrong/i)).toBeVisible();
```

## 11. Useful commands

```bash
npx playwright test tests/search.spec.ts --project=chromium --reporter=line
npx playwright test -g "shows results" --headed      # watch it run
npx playwright test --repeat-each=3                    # flakiness check
npx playwright show-trace test-results/**/trace.zip    # debug a failure
npx playwright codegen https://example.com             # record locators interactively (user-driven)
```
