# Notes

1. Copied the prepared `node_modules` (@playwright/test 1.58.2) instead of running `npm install`; declared the same devDependency in `package.json`.
2. Explored playwright.dev with a throwaway Node script (Playwright library, headless Chromium, kept outside the project): clicked the "Search" button, confirmed the DocSearch input is a `searchbox` ("Search docs"), typed `locators`, and listed the result `option`s and their hrefs. The first option is exactly "Locators" -> `/docs/locators`; others are "Filtering Locators", "Other locators", etc.
3. Wrote `playwright.config.ts` (baseURL https://playwright.dev, chromium) and `tests/docs-search.spec.ts`.
4. Locators: role-based only — `getByRole('button', {name: /search/i})`, `getByRole('searchbox')`, `getByRole('option', {name: 'Locators', exact: true})` (exact to avoid the sub-section hits), and verification via URL `/docs/locators`, H1 "Locators", and page title.
5. Ran `npx playwright test`: passed first time; also passed with `--repeat-each=3`. Final run output is in `run-log.txt`.
