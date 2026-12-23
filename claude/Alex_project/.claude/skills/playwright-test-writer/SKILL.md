---
name: playwright-test-writer
description: Write reliable end-to-end Playwright tests in TypeScript (@playwright/test) by first exploring the real web page with the Playwright browser to discover stable locators, then writing, running and fixing the test until it passes. Use this skill whenever the user asks to create, write, generate, add, automate or convert anything into a Playwright / e2e / UI / browser test, gives a URL and a scenario to "test" or "automate", wants a spec file for a user flow (login, search, checkout, video playback, forms...), or asks to turn manual QA steps into automated tests — even if they don't say "Playwright" explicitly but the project uses it.
---

# Playwright test writer

Goal: produce a TypeScript `@playwright/test` spec that **passes against the real site**, uses **locators a human would recognise**, and **fails for the right reason** when the feature breaks.

The biggest source of bad Playwright tests is guessing selectors from memory. A guessed `#search-input` or `.btn-primary` looks plausible and is usually wrong. So the core of this workflow is: look at the real page first, write second, run third.

## Workflow

### 1. Pin down the scenario

From the request, extract: the start URL, the user steps, and what must be true at the end (the assertions). If the user gave only a vague goal ("test the search"), choose a sensible happy path plus the most obvious failure/edge case, and say what you chose. Ask only if something essential is missing and can't be discovered from the site (e.g. credentials).

### 2. Inspect the project

Look before you scaffold — fitting the existing conventions matters more than your preferences.

- Find `playwright.config.ts|js`, the `testDir`, `baseURL`, existing specs, fixtures, page objects, helper folders, and `package.json` scripts.
- If tests already exist, mirror their style: file naming, page object usage, fixtures, how auth is done, `test.describe` structure.
- If there is **no Playwright setup**, scaffold a minimal one (see `references/patterns.md` → "Minimal project setup"): `npm init -y`, `npm i -D @playwright/test`, `npx playwright install chromium`, a small `playwright.config.ts`, and a `tests/` folder. Don't run the interactive `npm init playwright` — it prompts.

### 3. Explore the live page with the browser

Use the Playwright MCP browser tools (`mcp__playwright__browser_*`; load them with ToolSearch if they are deferred) to walk through the scenario exactly as the test will:

1. `browser_navigate` to the start URL.
2. `browser_snapshot` to read the accessibility tree. This tree is what `getByRole` / `getByLabel` / `getByText` match against, so the roles and accessible names you see there translate directly into locators.
3. Perform each step for real (`browser_click`, `browser_type`, `browser_fill_form`, `browser_select_option`, `browser_press_key`) and snapshot again after each step that changes the page. Note: what appeared, what URL you landed on, how long things took, and whether anything popped up.
4. Watch for the things that make tests flaky and must be handled in code: cookie/consent banners, login walls, newsletter modals, iframes (embedded players, payment forms, consent managers), lazy-loaded lists, A/B variants, animations, new tabs.
5. If a role/name is ambiguous (two "Search" buttons), find what makes it unique: a parent region (`getByRole('navigation')`, `getByRole('dialog')`), `exact: true`, or a `data-testid` visible via `browser_evaluate`.

The `ref=eNN` identifiers in snapshots are temporary handles for the MCP session only — never put them in test code.

**If the MCP browser is unavailable** (tools missing, or another agent is using it), use the bundled script instead. Run it from the project root (it resolves Playwright from there):

```bash
node <skill-dir>/scripts/aria-snapshot.mjs <url> [--click "role:name"]... [--fill "label=value"]... [--selector "css"]
```

It prints the page's ARIA snapshot (same format `getByRole` uses) after optional steps. Run it again for each page state you need.

### 4. Write the test

Read `references/patterns.md` for code templates (consent handling, iframes, auth via storageState, network waits, video players, page objects) when the scenario needs any of them.

Locator priority — pick the first that uniquely works:
1. `page.getByRole('button', { name: 'Sign in' })` — matches what users and assistive tech see
2. `getByLabel`, `getByPlaceholder`, `getByAltText`, `getByTitle`
3. `getByText` for non-interactive content
4. `getByTestId` when the project has test ids
5. CSS only as a last resort, short and semantic (`[data-qa=...]`, `video`), never long chains of generated classes, never XPath, never `nth()` unless order is the point of the test

Rules that keep tests reliable (and why):
- **Web-first assertions** (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`, `toHaveCount`). They auto-retry; a manual `isVisible()` check or `expect(await x.textContent())` snapshots one instant and flakes.
- **No `page.waitForTimeout()`**. Fixed sleeps are slow when the site is fast and flaky when it is slow. Wait on a condition: an assertion, `waitForURL`, `waitForResponse`.
- **Assert outcomes the user cares about**, not just that a click didn't throw. Every test needs at least one meaningful `expect` at the end, and usually one per step that changes state.
- **Independent tests**: each test sets up its own state; no reliance on order. Put shared setup in `beforeEach` or a fixture.
- **No secrets in code**: read credentials from `process.env` and say which variables to set.
- **Assertions on dynamic data** (counts, prices, dates) should check shape or a regex, not a value that changes daily.
- Use `test.step('...')` for multi-step flows so the report reads like the manual test case.
- Name tests by behaviour: `'shows an error for a wrong password'`, not `'test 2'`.

Structure: one spec per feature in the project's test dir, `test.describe` per feature. Add a page object only if the project already uses them or the same page is driven by several tests — for a single short test it's just indirection.

### 5. Run it and make it green

```bash
npx playwright test <spec-path> --project=chromium --reporter=line
```

- If it fails, read the error and the call log. Diagnose against the real page (snapshot again with the MCP browser or the script) rather than guessing. Common causes: wrong accessible name, element is inside an iframe, consent banner covering the page, strict-mode violation (locator matched several elements), navigation not awaited.
- After it passes, run it a few times to catch flakiness: `--repeat-each=3`. Fix any intermittent failure at its cause instead of adding retries or sleeps.
- If the site itself blocks automation (captcha, bot wall, geo-block) say so plainly rather than hacking around it.

Do not report the test as working unless you actually ran it and saw it pass. If you couldn't run it, say exactly why.

### 6. Report

Tell the user briefly:
- the spec file path, and the command to run it
- what the test covers (steps and assertions), in a few lines
- the run result (passed N/N, repeat-each result)
- anything they must provide (env vars, auth state) and any assumptions or fragile spots you noticed (A/B tests, third-party iframes, data that may change)
