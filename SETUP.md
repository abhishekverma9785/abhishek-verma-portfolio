# Private publishing dashboard — setup

This adds a phone- and laptop-friendly writing manager at `/admin/`. It stores drafts and published pieces in `content/writings.json` in your GitHub repository. Publishing makes a Git commit; GitHub Pages then rebuilds the static site.

## Important security model

GitHub Pages cannot run a private server or protect a server-side admin route. This setup therefore uses GitHub OAuth with a tiny Cloudflare Worker as the confidential OAuth callback. The GitHub **client secret stays in Cloudflare**, never in this repository. The short-lived user token is held in the browser session and can be revoked from GitHub. The OAuth app requests `public_repo` access, which is broader than a single repository; use this only with your own trusted admin account and revoke the app if you stop using it. The repository's GitHub write permission remains the final gate for commits.

## 1. Set the repository values

Edit `config.js`:

- `owner`: your GitHub username
- `repo`: exact repository name (for example, `abhishek-verma-portfolio`)
- `branch`: the branch used by GitHub Pages (usually `main`)
- `githubClientId`: the OAuth App client ID (step 3)
- `oauthWorkerUrl`: your Cloudflare Worker URL (step 2)
- Optional `adminUsername`: your GitHub username. If omitted, it uses `owner`.

Do not put a client secret, personal access token, or other private credential in `config.js`.

## 2. Deploy the OAuth callback Worker

1. Create/sign in to a Cloudflare account.
2. Open **Workers & Pages** → **Create** → **Worker** and name it, e.g. `av-portfolio-oauth`.
3. Replace the starter code with `worker/index.js` from this folder and deploy.
4. In Worker **Settings → Variables and Secrets**, add:
   - `GITHUB_CLIENT_ID` as a text variable
   - `GITHUB_CLIENT_SECRET` as a secret
   - `SITE_ORIGIN` as your exact GitHub Pages site origin/path, e.g. `https://USERNAME.github.io/REPOSITORY` (no trailing slash)
5. Copy the Worker URL, e.g. `https://av-portfolio-oauth.YOUR-SUBDOMAIN.workers.dev`.

If your Pages site uses a custom domain, set `SITE_ORIGIN` to that exact HTTPS origin instead.

## 3. Create the GitHub OAuth App

On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.

- Application name: `Abhishek Verma Writing Desk`
- Homepage URL: your GitHub Pages website URL
- Authorization callback URL: `https://YOUR-WORKER-URL/callback`

Register it. Copy the Client ID into `config.js` and the Worker variable. Generate a client secret and add it only as the Cloudflare Worker secret. Do not enable Device Flow; this is a website dashboard using the normal browser OAuth redirect flow.

## 4. Upload and publish the site

Upload the entire contents of this folder to the root of your GitHub Pages repository (not the folder itself). Keep the `admin`, `content`, and `worker` folders, plus `config.js`, `index.html`, `style.css`, and `script.js`.

In `config.js`, set the exact repository owner and name. Commit the changes. Wait for GitHub Pages to deploy.

## 5. Use the dashboard

Visit `https://USERNAME.github.io/REPOSITORY/admin/` (or `/admin/` on your custom domain), sign in with the GitHub account matching `adminUsername`, then:

1. Tap **New writing**.
2. Add a title, section, short introduction and full text.
3. Choose **Keep as draft** or **Publish on website**.
4. Tap **Save to GitHub**.

To edit or delete, use the buttons beside a piece. Published work appears automatically in its category on the public portfolio. Drafts stay out of public view.

## Notes

- The first publish creates a Git commit to `content/writings.json`; the public site reads that JSON file.
- GitHub Pages deployment can take a minute or two after a commit.
- The dashboard is mobile responsive. For long Hindi pieces, a laptop keyboard is more comfortable, but phone editing works.
- Back up the repository as usual. Deleting a published item removes it from the current site content but its earlier Git history may still contain it.
- Before going live, replace the contact email and social links in `index.html`, and replace the sample cards with final approved writing.
