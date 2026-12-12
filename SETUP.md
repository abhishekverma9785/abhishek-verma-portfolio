# Setup guide — Abhishek Verma writing dashboard

## What this package contains
- `admin/`: the dashboard page
- `content/writings.json`: published writing data
- `worker/worker.js`: secure publishing API (Cloudflare Worker)
- `worker/wrangler.toml`: Worker configuration template

## Step A — Upload the files
1. Extract this ZIP on your laptop.
2. Open the extracted folder.
3. Upload the `admin` and `content` folders to the ROOT of your existing GitHub repository (`abhishek-verma-portfolio`).
4. Upload the `worker` folder too, so its instructions/code are stored in your repo.
5. Commit the changes.
6. Your dashboard page will then be available at:
   https://abhishekverma9785.github.io/abhishek-verma-portfolio/admin/

The dashboard will show a setup notice until the secure Worker is configured. This is expected.

## Step B — Secure publishing setup (do this only after Step A)
The dashboard cannot securely publish directly from a public GitHub Pages site. A server-side service is required so your GitHub OAuth secret is never exposed to visitors.

The included Worker is a starting implementation. It requires:
- A GitHub OAuth App (not a GitHub password or personal access token)
- A Cloudflare account
- A Cloudflare Worker
- Cloudflare KV namespace named `SESSIONS`
- Worker secrets/variables: `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `SITE_ORIGIN`, `SESSION_SECRET`
- KV binding named `SESSIONS`

Do not deploy until the OAuth callback URL and Worker URL are configured consistently. Ask for step-by-step help before creating these settings.

## Important privacy note
GitHub Pages is public hosting. The `/admin/` URL itself is not private. Access control must be enforced by the Worker API; merely hiding the URL or adding a password prompt in browser JavaScript is not secure.
