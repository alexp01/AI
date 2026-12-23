# Notes

1. Inspected the live page by fetching its HTML with curl (Playwright MCP browser was off-limits). The login form has labelled inputs (`<label for="username">`, `<label for="password">`) and a submit button with text "Login".
2. Submitted the form with curl (wrong password and valid credentials) to capture the real outcomes:
   - wrong password: stays on `/login`, `#flash` shows "Your password is invalid!"
   - valid (tomsmith / SuperSecretPassword!): redirects to `/secure`, `#flash` shows "You logged into a secure area!", h2 "Secure Area", "Logged in as tomsmith", Logout link.
3. Copied the prepared node_modules (@playwright/test 1.58.2), wrote package.json, playwright.config.ts (baseURL, chromium, list reporter) and tests/login.spec.ts.
4. First run: 1 failure - `getByRole('heading', { name: 'Secure Area' })` matched both the h2 and the h4 "Welcome to the Secure Area...". Fixed with `exact: true` (applied to the "Login Page" heading too) and added a "Logged in as tomsmith" check.
5. Final run: 2 passed (log in run-log.txt).

Locators: user-facing ones first (getByLabel for inputs, getByRole for button/headings/link, getByText); `#flash` id used for the flash message since it has no accessible role/name of its own and the id is stable.
