# Notes: playwright.dev docs search test

1. Read the playwright-test-writer SKILL.md and references/patterns.md.
2. Project dir was empty, so I set up a minimal project: package.json with devDependency `@playwright/test ^1.58.2` and node_modules copied from the todomvc run instead of running npm install. I added playwright.config.ts (from patterns.md, baseURL `https://playwright.dev`, chromium project) and a `tests/` folder.
3. Looked at the live site with the Playwright MCP browser:
   - `browser_navigate` to https://playwright.dev, then `browser_snapshot`. The search trigger is `button "Search (Meta+k)"` inside `navigation "Main"`. The shortcut in the name depends on the OS, so the spec matches `/^Search/`. No cookie banner or modal showed up.
   - Clicked it and snapshotted again. The Algolia DocSearch modal opened with `searchbox "Search"`, which already has focus.
   - Typed `locators` and saved a snapshot to a file. The results are grouped into several `listbox "Search"` blocks (Guides, Classes, ...), each with `option > link`. The top Guides result is `link "Locators"` (/docs/locators). Other results have names like "Filtering Locators Locators" and "Locator", so the spec uses `exact: true`, scoped to `option`.
   - Clicked it and landed on https://playwright.dev/docs/locators, title "Locators | Playwright", with `heading "Locators" [level=1]` inside `main`.
4. Wrote tests/docs-search.spec.ts using role-based locators, test.step per manual step and web-first assertions (URL, title, H1, search modal closed). It has no sleeps.
5. Ran it: 1 passed. Ran `--repeat-each=3`: 3/3 passed. The final run output is in run-log.txt.

Fragile spots: the search results come from the third-party Algolia index, so their ranking and wording can change. The test picks the result by exact name rather than position to reduce that risk.
