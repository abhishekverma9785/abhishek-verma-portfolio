# Abhishek Verma — Hindi Writer Portfolio

Responsive static portfolio with a GitHub-backed private publishing dashboard.

## Website sections
- Poetry & Prose
- Short Stories
- Screenwriting
- Articles & Blogs
- About, Services and Contact

## Publishing dashboard
Open `/admin/` after completing [`SETUP.md`](SETUP.md). The dashboard is designed for phone and laptop screens. It saves drafts and published pieces into `content/writings.json` through the GitHub API.

## Files
- `index.html`, `style.css`, `script.js` — public portfolio
- `config.js` — public repository and OAuth client configuration (no secrets)
- `content/writings.json` — writing content database
- `admin/` — private editor interface
- `worker/index.js` — Cloudflare OAuth callback (deploy separately; keep the client secret in Worker secrets)
- `SETUP.md` — step-by-step activation instructions

**Important:** GitHub Pages is static hosting. The dashboard requires the Cloudflare Worker OAuth callback setup described in `SETUP.md`; it is not active until the repository values, OAuth App and Worker are configured.
