# Best_Smartphones — Static site

This repository contains a simple, modern static website that showcases curated picks for best smartphones. It's ready to publish on GitHub + Netlify.

What you get
- Static files: `index.html`, `css/styles.css`, `js/app.js` and sample data in `data/phones.json`.
- `netlify.toml` to configure Netlify publish settings.
- A GitHub Actions workflow to optionally deploy to Netlify using the Netlify CLI (requires secrets).

Quick local preview

You can preview the site locally using a simple static server. If you have Python installed:

```bash
# from repo root
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

Or using Node.js http-server:

```bash
# install once
npm install -g http-server
http-server -c-1 .
```

Publish to GitHub (example)

1. Initialize git (if not already):

```bash
git init
git add .
git commit -m "Initial site: Best Smartphones"
git branch -M main
git remote add origin https://github.com/divijgoyal11/Best_Smartphones.git
git push -u origin main
```

If you get authentication errors, follow GitHub's instructions to set up an SSH key or use a Personal Access Token.

Deploy to Netlify (recommended: connect via GitHub)

- Option A — Netlify web UI (easiest):
  1. Go to https://app.netlify.com and sign in.
  2. New site → Import from GitHub → select this repo.
  3. Build settings: there's no build step (static). Set "Publish directory" to `.` (repo root) and leave the build command blank. Then click Deploy.

- Option B — Netlify CLI (one-off or script):

```bash
# install
npm i -g netlify-cli
# login (opens browser)
netlify login
# then from repo root
netlify init    # follow prompts: link to existing site or create a new one
netlify deploy --prod --dir .
```

Automatic deploys via GitHub Actions (optional)

There's a workflow at `.github/workflows/netlify-deploy.yml`. To use it you must add two GitHub repository secrets:

- `NETLIFY_AUTH_TOKEN` — your Netlify personal access token.
- `NETLIFY_SITE_ID` — the ID of the site in Netlify (found in Site settings > General > Site details).

Both will allow the action to run `netlify deploy --prod` on push.

Notes
- The site is intentionally simple and framework-free so Netlify can host it without a build step.
- Expand by adding more phone entries to `data/phones.json`, images, and deeper review pages.

If you'd like, I can:
- Add product images and an image pipeline.
- Add search indexing (Algolia) or client-side caching.
- Help push to GitHub and finish Netlify setup interactively (you'll need to provide access/credentials or run the few commands locally).
