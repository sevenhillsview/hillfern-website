# hillfern-website

The public website for **Hillfern the Green Koala** and the *Hush Bedtime
Stories* books — https://hillfern.com

Plain static HTML/CSS/JS. No framework, no build step: what is in this repo is
exactly what is served.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Home page (hero with the three floating book covers, books, friends, listen, coloring page, parents, waitlist) |
| `privacy.html` | Privacy policy |
| `terms.html` | Terms & conditions |
| `assets/css/styles.css` | All styling, organized in numbered sections with comments |
| `assets/js/main.js` | Small progressive-enhancement script (site works without it) |
| `assets/images/` | Book covers and character art (real files, descriptive names) |
| `assets/audio/` | Book 1 read-aloud narration |
| `assets/downloads/` | Free coloring page PDF |
| `CNAME` | GitHub Pages custom domain: `hillfern.com` |

## How deployment works

Pushing to `main` starts the **Deploy site to GitHub Pages** workflow
(`.github/workflows/deploy.yml`). The deploy job runs in the `production`
environment, which has **required reviewers** turned on — a human must approve
each run in GitHub before anything goes live. Nothing deploys on its own.

## Content rules (keep these in every edit)

- The kookaburra is **Lark**. Never use the retired names "Burra" or "Sage".
- All three books are **coming soon** — never claim a book is on sale or live
  on Amazon until it actually is.
- **Story protection:** never publish full story text, and never show pages
  11–12 of any book. Covers and short teasers only.
- Owner is **Seven Hills View LLC**. No personal names anywhere.
- No fake reviews, no claims the books can't back up.
- The stories and illustrations are AI-assisted with human finishing — that
  disclosure stays on the site and in every book.

## DNS (one-time, at the registrar)

`hillfern.com` must point at GitHub Pages: four A records
(185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a
`www` CNAME to `sevenhillsview.github.io`. Until DNS is pointed, the site is
reachable at https://sevenhillsview.github.io/hillfern-website/ once the
first deployment is approved.
