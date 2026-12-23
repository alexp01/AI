# Notes — TodoMVC Active filter test

Steps taken (following the playwright-test-writer skill):

1. **Scenario**: start at https://demo.playwright.dev/todomvc; add 3 todos; complete the 2nd; click "Active"; assert only the 2 uncompleted todos show and the counter reads "2 items left".
2. **Project**: output dir was empty, so scaffolded a minimal project: `npm init -y`, `npm i -D @playwright/test@1.58.2` (matches installed browsers), `playwright.config.ts` (baseURL `https://demo.playwright.dev`, chromium project, trace/screenshot on failure), `tests/` folder, `test`/`test:e2e` npm scripts.
3. **Live page inspection (Playwright MCP browser)**:
   - `browser_navigate` + `browser_snapshot`: input is `textbox "What needs to be done?"`.
   - Typed 3 todos with Enter, snapshotting after each: each todo is a `listitem` with `checkbox "Toggle Todo"`; footer counter shows "N item(s) left"; filters are links "All" / "Active" / "Completed".
   - All checkboxes share the name "Toggle Todo", so the checkbox must be scoped to its todo row.
   - `browser_evaluate` listing `[data-testid]`: the app exposes `todo-item` (li), `todo-title` (label) and `todo-count` (span) test ids — used for list/count assertions.
   - Clicked the 2nd checkbox: counter went 3 -> 2, li got class `completed`, "Clear completed" button appeared.
   - Clicked "Active": URL became `#/active`, list showed only "Buy milk" and "Pay bills", counter "2 items left".
   - No consent banners, iframes or popups.
4. **Spec**: `tests/todomvc-active-filter.spec.ts`, one `test.describe`, `test.step`s mirroring the manual steps, web-first assertions only (no sleeps).
5. **Run**: `npx playwright test tests/todomvc-active-filter.spec.ts --project=chromium` -> 1 passed; `--repeat-each=3` -> 3 passed. Final run output in `run-log.txt`.
