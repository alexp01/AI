# Notes

1. Created an npm project, installed `@playwright/test@1.58.2` (matches the cached browsers) and `typescript` as dev deps.
2. Wrote `playwright.config.ts` (testDir `./tests`, baseURL `https://demo.playwright.dev`, chromium only, list reporter, trace on failure).
3. Locator discovery (no MCP browser allowed): fetched the page HTML with curl, then grepped the app bundle (`js/bundle.js`) for `data-testid`, `placeholder` and `aria-label` attributes. Found `todo-item`, `todo-count`, `todo-title` test IDs, placeholder `What needs to be done?`, checkbox aria-label `Toggle Todo`, and filter links (All/Active/Completed).
4. Wrote `tests/todomvc-active-filter.spec.ts`: adds 3 todos, checks the second, clicks the Active filter, then asserts the URL is `#/active`, exactly 2 items (1st and 3rd) are shown, the 2nd is hidden, and the counter reads "2 items left".
5. Type-checked with `tsc --noEmit`, then ran `npx playwright test`. It passed on the first run (output in `run-log.txt`).

Locators: user-facing ones first (`getByPlaceholder`, `getByRole('checkbox', { name: 'Toggle Todo' })`, `getByRole('link', { name: 'Active' })`), and the app's `data-testid`s (`getByTestId`) for list items and the counter. No CSS or XPath selectors. All checks are web-first `expect` assertions that retry, with no fixed waits.
