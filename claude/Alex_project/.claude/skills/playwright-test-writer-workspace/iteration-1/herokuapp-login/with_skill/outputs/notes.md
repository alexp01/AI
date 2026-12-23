# Notes

1. Read the skill's SKILL.md and references/patterns.md.
2. Project dir was empty -> scaffolded minimal setup: package.json (devDependency @playwright/test ^1.58.2, node_modules copied from the todomvc run instead of npm install), playwright.config.ts (baseURL https://the-internet.herokuapp.com, chromium project), tests/.
3. Inspected the live page with the Playwright MCP browser:
   - browser_navigate to /login, browser_snapshot: heading "Login Page", textboxes "Username"/"Password" (labelled), button " Login" (icon glyph in name -> used regex /login/i), empty region "Messages".
   - Filled tomsmith + wrong password, clicked Login, snapshot: stays on /login, region "Messages" shows "Your password is invalid!".
   - Filled tomsmith / SuperSecretPassword!, clicked Login, snapshot: URL /secure, Messages region "You logged into a secure area!", heading "Secure Area", paragraph "Logged in as tomsmith", link "Logout".
   - No consent banners, iframes or popups.
4. Wrote tests/login.spec.ts using getByLabel / getByRole / getByText, web-first assertions, test.step, no sleeps. Credentials read from LOGIN_USERNAME / LOGIN_PASSWORD env vars, defaulting to the public demo credentials shown on the page.
5. Ran: `npx playwright test tests/login.spec.ts --project=chromium` -> 2/2 passed on first try; `--repeat-each=3` -> 6/6 passed. Final run log in run-log.txt.
