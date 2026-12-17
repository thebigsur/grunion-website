# Grunion RFC Website

This folder is a git clone of github.com/thebigsur/grunion-website.
The live site is hosted on Netlify and auto-deploys whenever changes
are pushed to the `main` branch.

## Architecture — keep it boring
Plain static HTML/CSS/JS. The repo is exactly what gets deployed — no build
step. Do NOT add a framework, package manager, build system, bundler, CMS,
or dependency unless Josh explicitly approves after hearing the maintenance
tradeoffs. Simplicity here is deliberate, not an accident.

## Files
- index.html — home page
- the-78-club.html — The '78 Club page
- history.html — club history page
- MERchives.html — photo & document archive (Google Drive-backed)
- fossils.html — Central Coast Fossils retro page
- thanks.html — newsletter confirmation page, retro Fossils style (Campaign Monitor redirects here)
- play.html / coach.html — paid-ad landing pages for the 2027 campaigns
  (/play and /coach). Deliberately have NO site nav: on a paid landing page
  every nav link is an exit. Not linked from any other page.
- play-thanks.html / coach-thanks.html — form success pages. These URLs are the
  Google Ads conversion triggers; Google cannot count a lead-form conversion
  without them. Do not rename or repath them.
- 404.html — not-found page
- styles.css — site styles (modern pages; retro pages carry their own inline CSS on purpose)
- site.js — site scripts + CONFIG block (all external links/IDs)
- netlify.toml — pretty URLs, caching & security headers
- robots.txt / sitemap.xml — SEO files (update sitemap if a page is added/removed)
- assets/ — images and other media
- dashboard/index.html — private club analytics dashboard, Overview page: email,
  web traffic, site health (passcode-gated, unlisted; deliberately NOT in nav,
  sitemap, or robots.txt — noindex via meta + header)
- dashboard/ads/index.html — the dashboard's Ad Campaigns page (/dashboard/ads/):
  same passcode, same rules, linked from the dashboard header only
- dashboard/dashboard.css + dashboard/dashboard-core.js — the styles and the
  shared script (passcode gate, api calls, tiles, tables, SVG chart) both
  dashboard pages load; page-specific code stays inline in each page. Still no
  build step: plain files served as-is.
- netlify/functions/ — cm-stats.mjs, ga-stats.mjs, netlify-stats.mjs, ads-stats.mjs:
  serverless data proxies for the dashboard (zero npm dependencies; API keys live
  only in Netlify env vars — see DASHBOARD-SETUP.md). ads-stats.mjs is the ads
  tracker: Google Ads via the GA4 link + the Meta Marketing API (every ad
  account assigned to the grunion-dashboard system user) + our own form
  leads, joined by campaign name, plus the Google Ad Grants campaigns read
  from sbrfc.com's GA4 property and forms (DASHBOARD-SETUP.md step 6, 6f).
  Grant spend is free credit and stays out of the money totals.
- netlify/functions/board/ — the Sponsor Board (jersey-tile email campaign
  metrics from Instantly, read-only). board.mjs serves BOTH the page and its
  JSON feed at /board/<BOARD_SLUG>/ ; page.mjs is the page markup/CSS/JS as a
  template. The random slug and the read-only Instantly key exist only as
  Netlify env vars (BOARD_SLUG, INSTANTLY_KEY) — never in files. Unlisted on
  purpose: no nav, sitemap, or robots entry; noindex via meta + header.
- netlify/functions/club78-webhook.mjs — The '78 Club signup pipeline: Zeffy
  webhook receiver (payment.created — welcomes ACH donors before the transfer
  settles, by Josh's decision) that totals a donor's membership year,
  works out the tier, logs to the private "'78 Club Signups" sheet, puts the
  name on the Patron Wall tab, and emails the donor from treasurer@sbrfc.com.
  Secrets (ZEFFY_WEBHOOK_SECRET, ZEFFY_API_KEY, CLUB78_ADMIN_KEY) live only in
  Netlify env vars. Its admin endpoints use CLUB78_ADMIN_KEY (fallback:
  DASHBOARD_KEY until that is set); a failed Google read fails the run so Zeffy
  retries, and the donor email is marked "sending" before it goes out.
- CLUB78-SETUP.md — '78 Club pipeline handbook (env vars, rules, testing, templates)
- DASHBOARD-SETUP.md — dashboard env-var setup + troubleshooting guide
- SPONSOR-BOARD-SETUP.md — Sponsor Board handbook (where the key lives, rotation,
  definitions, verification)

## Editing rules
- CONFIG at the top of site.js is the single source of truth for contacts,
  URLs, IDs, and keys. HTML uses data-* attributes filled at runtime.
  Config changes go in CONFIG only.
- Treat all Google Sheet/Drive text as untrusted: use textContent, or run it
  through esc() before any innerHTML interpolation.
- Never render sample/placeholder data as if it were real. Keep the honest
  "temporarily unavailable" states and the "Updated <date>" cache tag.
- The Google Sheets/Drive no-code editing workflow is the core design. Do not
  replace it with build pipelines, snapshot generators, or serverless functions
  unless live delivery has actually proven unreliable.
- Images: compress before committing (target <300KB; palette-quantized PNG works
  well for the crest artwork), keep the same-filename replacement convention,
  and give every new <img> width/height attributes (+ loading="lazy" below the fold).
- Sponsor images are served from assets/ with a remote onerror fallback —
  keep sponsor logos local; don't reintroduce hotlinks.
- The Campaign Monitor archive script uses document.write. It must stay inline
  exactly where it is in index.html — never add async/defer to it.
- Retro pages (fossils.html, thanks.html) are deliberately styled like the
  2000s site — don't modernize them.
- The landing pages (play, coach, and their -thanks pages) are the ONE exception
  to the duplicated header/footer rule below: they carry a stripped header with
  no nav, on purpose. Don't "fix" it by adding the site nav — it would undo the
  reason they exist. Their CSS lives at the bottom of styles.css under the
  LANDING PAGES banner, namespaced .lp-* and .co-*; the two rules that touch
  `body`/`html` are scoped to `[data-page^="lp-"]` so they can't reach the rest
  of the site.
- The landing-page forms carry hidden utm_* / gclid / fbclid / landing / referrer
  inputs, filled by the attribution script at the bottom of play.html and
  coach.html; the -thanks pages fire gtag lead_play / lead_coach and the landing
  pages fire tap_text / tap_email. The dashboard's Ad Campaigns page and the
  Google Ads conversion import depend on all of it. Don't remove or rename them.
- Both -thanks pages are noindex (meta tag + X-Robots-Tag in netlify.toml).
  /play is indexable and IS in sitemap.xml on purpose — it is the site's best
  organic answer for "rugby santa barbara". Since 23 Sep 2026 /coach is ALSO
  indexable and in sitemap.xml, with JobPosting structured data in its <head>
  (validThrough 2027-08-31) so it can show in Google's job listings. When the
  coach seat is filled, the same day: pause the coach ads, then either take
  /coach down, or delete the JobPosting block, put back
  <meta name="robots" content="noindex" /> and the /coach + /coach.html
  X-Robots-Tag blocks in netlify.toml, and remove /coach from sitemap.xml.
- /play and /play-thanks have a date switch: elements with data-when="<group>"
  plus data-from / data-until (YYYY-MM-DD, both days included, the reader's
  local date) are alternate versions of one line. The inline script after
  </main> shows the first version whose dates cover today and hides the rest;
  the undated version is the everyday one and the no-JS fallback. Add
  ?asof=YYYY-MM-DD to the URL to preview a day. 2026-27 dates: pre-season
  countdown through Tue 3 Nov 2026 ("Pre-season starts Tue Nov 3"), holiday
  break 11 Dec to 4 Jan ("Back Tue Jan 5"). Change them each season, and keep
  /coach's pre-season months (November–December) in step.
- 2027 Sponsors area + jersey thank-you pop-up (home page only, Dec 2026). The
  `.s27` block inside the Sponsors section lists the businesses on the 2027 jersey:
  logos are white-on-transparent PNGs in assets/sponsors-2027/ (made from Josh's
  "1 - All Logos (white)" set), each linked to the business's website. The `#ty`
  block near the bottom of index.html is the pop-up (jersey that flips front/back,
  assets/jersey-2027-front.jpg / -back.jpg); its script is the last block in site.js
  and its CSS is the last block in styles.css. It opens by itself once per browser
  (localStorage key grunionThanks2027) through THANKS_UNTIL (2027-01-17), and any
  time from the "See The 2027 Jersey" button or from /?thanks. The logo ribbon in
  the pop-up is built from the `.s27` logo list, so add/remove a sponsor there only.
  The "Home opener January 16th" line hides itself after 2027-01-16 (data-ty-until).
- Header/footer markup is duplicated across the modern pages by design. A shared
  change must be applied to index, history, MERchives, the-78-club, fossils, and 404.
- Netlify's pretty-URL setting lowercases paths: the MERchives page is canonically
  `/merchives`. Internal links are extensionless everywhere (`/history`, `/fossils`,
  `/the-78-club`, `/coach`, `/play`, `/` + `#anchor`), matching the canonicals.
- Google Fonts: only the weights in use are requested (Saira 700/800/900, Libre
  Franklin 400/400i/600/700, Plex Mono 400/500/600). A new weight in CSS needs
  adding to the `<link>` on every page or the browser will synthesize it.
- The four family/map photos on the home page are real `<img class="ph-img">`
  tags inside `.ph` boxes (lazy-loaded), not CSS backgrounds; the gallery strip
  only starts fetching when it scrolls near.
- The `*.md` handbooks (README, CLAUDE, CLUB78-SETUP, DASHBOARD-SETUP,
  SPONSOR-BOARD-SETUP) and everything under `/netlify/*` are 404'd by
  netlify.toml so they are not public pages.
- Don't change donation/tax wording (EIN, 501(c)(3), deductibility) without
  flagging it for Josh to review. That includes the acknowledgment paragraph the
  '78 Club emails carry (built in club78-webhook.mjs / the Emails tab).
- The '78 Club email copy is edited in the "Emails" tab of the '78 Club Signups
  sheet, not in code; the function's built-in templates are only the seed.
- Don't rotate or swap API keys, Drive folder IDs, or external service URLs
  without calling out the impact first. The Drive API key in site.js is public
  by design and restricted in Google Cloud Console (Drive API only +
  grunionrugby.com referrers — verified July 2026).
- The dashboard pages (dashboard/index.html, dashboard/ads/index.html) must keep NO GA snippet — it would
  inflate the traffic numbers it reports. Keep it out of sitemap.xml, robots.txt,
  and all nav/footers. The functions must stay dependency-free (node: built-ins
  only, no package.json) — the "no build step" rule applies to them too.
- Same rules for the Sponsor Board: no GA snippet, never linked, and the board
  function must stay GET-only against Instantly (never send, create, edit, or
  delete anything there). Its page has no static file by design — putting one
  in the repo would publish the hidden URL. Test campaigns (names containing
  TEST / FORMAT / TIMING) are excluded from every number.

## Workflow when I ask you to update the site
1. Before editing, run `git pull` to make sure the local copy is current
   (I sometimes edit files directly on GitHub's website).
2. Edit the relevant file(s) in place.
3. Verify before showing me anything:
   - `node --check site.js` passes
   - every local href/src referenced in HTML exists in the repo
   - the change is applied to every page it affects
4. Show me a summary of what changed and let me review.
5. The sandbox can commit but cannot push (no GitHub credentials), and can
   leave stale .git lock files behind. After I approve, commit, then give me
   copy-paste terminal commands that remove stale lock files and push:
   ```
   cd ~/Documents/grunion-website
   rm -f .git/index.lock .git/refs/heads/main.lock
   git push origin main
   ```
6. Tell me Netlify will redeploy automatically (usually under a minute), and
   include the previous commit hash so we can `git revert` if needed.

## Notes
- Always pause for my approval before pushing — don't push automatically.
- Keep commit messages short and descriptive.
