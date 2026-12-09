# Grunion RFC Website

The official website for the Grunion Rugby Football Club, Santa Barbara.
Playing since 1978, founded 1980. Live at https://grunionrugby.com

This is a plain static website — just HTML, CSS, and JavaScript files. There is
no build step and no database. To change the live site, change a file in this
repository; the host (Netlify) republishes automatically within about a minute.

---

## What's in here

| File / folder        | What it is |
|----------------------|------------|
| `index.html`         | The main homepage (hero, fixtures, gallery, sponsors, play, news, contact). |
| `the-78-club.html`   | The '78 Club legacy-donor program page. |
| `history.html`       | Club history — crest evolution, Hall of Fame, original team, constitution. |
| `MERchives.html`     | The MERchives — photo & document archive (pulls from Google Drive). |
| `fossils.html`       | The Central Coast Fossils retro page (deliberately styled like the 2000s site). |
| `thanks.html`        | Newsletter confirmation page, retro Fossils style (Campaign Monitor sends subscribers here). |
| `play.html`          | Paid-ad landing page for new players (/play). No site nav on purpose. |
| `play-thanks.html`   | "Thanks" page after the /play form — the Google Ads conversion trigger. Don't rename. |
| `coach.html`         | Paid-ad landing page for the Head Coach posting (/coach). No site nav on purpose. |
| `coach-thanks.html`  | "Thanks" page after the /coach application — the Google Ads conversion trigger. Don't rename. |
| `404.html`           | The "page not found" page. |
| `styles.css`         | All styling for the modern pages. |
| `site.js`            | All the page logic **and the CONFIG block** (see below). |
| `assets/`            | All images the site uses (logo, hero photo, gallery photos, sponsor logos). |
| `dashboard/`         | Private club analytics dashboard (passcode-gated, unlisted, not in the nav). |
| `netlify/functions/` | Serverless functions: dashboard data proxies, the Sponsor Board, the '78 Club signup webhook. |
| `robots.txt`         | Search-engine crawl rules. |
| `sitemap.xml`        | List of public pages for search engines (update it if a page is added or removed). |
| `CLUB78-SETUP.md`    | Handbook for the '78 Club signup pipeline (env vars, rules, testing). |
| `DASHBOARD-SETUP.md` | Handbook for the dashboard (env vars, troubleshooting). |
| `SPONSOR-BOARD-SETUP.md` | Handbook for the Sponsor Board (where the key lives, rotation, definitions). |
| `netlify.toml`       | Host configuration (pretty URLs, caching). Leave it alone. |

---

## The one place to set your links: CONFIG

Open `site.js`. The very top is a block called `CONFIG`. Every "connect this
later" link lives there — and only there. Fill in a value between the quote
marks and save. Nothing else in the file needs editing.

```
SHEET_CSV_URL          Match Centre fixtures — published Google Sheet (CSV)
HOF_CSV_URL            Hall of Fame list (history page) — published Google Sheet (CSV)
PATRONS_DOC_URL        '78 Club patron wall — published Google Doc or Sheet
JOIN_78_URL            "Join The '78 Club" button — payment/registration link
DONATE_URL             Footer "Donate Any Amount" button — payment link
SPONSOR_EMAIL          Where sponsorship inquiries are emailed
GIVING_NAME/EMAIL/PHONE  '78 Club giving-conversation contact
EIN                    Your 501(c)(3) EIN — shows in the footer + '78 Club page
MEMBERS_DRIVE_*        MERchives — Google Drive API key + folder IDs
```

Until a value is filled in, that button/section shows a friendly placeholder —
nothing looks broken.

---

## How to update things (no coding)

### Update fixtures & results
The Match Centre reads the first tab of the "Website Sheet" Google Sheet
(linked via `SHEET_CSV_URL` in `site.js`). Editing the sheet updates the site.

Keep every season on that one tab, one row per match. Never delete old rows:
each season stays in the page's dropdown, and the running total counts them all.
Column headers: `Date, Time, Opponent, Competition, Location, Status,
GrunionScore, OpponentScore` (any order; `Division` is optional).

- The season is worked out from `Date` (August to July). A `Season` column is
  ignored unless the row has no readable date.
- `Time` is optional, e.g. `1:00 PM` or `1pm`. It shows with the date, before and
  after the match. If blank, upcoming matches show "Kickoff TBD".
- `Location` should be `Home` or `Away`; anything else (e.g. `Neutral`) is
  shown exactly as written.
- `Status` can stay blank. Use `Cancelled`, `Postponed`, or `Event` (for a day
  with no score, like Rugby Day). None of these count toward the record.
- After a match, fill in the two scores. The site works out win, loss or draw.
  A past match with no scores shows "Score to come".
- The page always opens on the newest season in the sheet.
- Add `?asof=YYYY-MM-DD` to the home page URL to preview another day.

If Google can't be reached, the site shows the last-loaded results with a small
"Updated <date>" tag, or an honest "temporarily unavailable" note — it never
shows made-up fixtures.

### Update the Hall of Fame
Same idea: a published Google Sheet with `Name, Year` columns, linked via
`HOF_CSV_URL`. Editing the sheet updates the history page.

### Update the '78 Club patron wall
Publish a Google Doc or Sheet of patron names by tier and paste its link into
`PATRONS_DOC_URL`. Tier headings: Founders' XV / Second XV / Supporters' Union.

### Update the MERchives
Pure drag-and-drop in the shared Google Drive folder. Season photos go in
"Recent Photos", in a folder named for the season (`2026-2027`). On August 1 the
site rolls over by itself: the new season shows as "Current Season", the one
before as "Last Season", and older ones move down to Legacy Photos. Never move or
rename them. Empty and future season folders stay hidden, so they can be made years
ahead. Any other folder (an event, say) shows under its own name. PDFs and Word
docs go in "Documents". The home page gallery uses the newest season with photos.

### Update photos  ← you'll do this often
All images live in the `assets/` folder. To change one, upload a new image
**with the same filename**, replacing the old one. The site is already looking
for that name, so it updates automatically.

- `assets/grunion-crest.png` — the logo / crest
- `assets/hero-action.jpg` — the big homepage hero photo (**.jpg**, not .png)
- `assets/mermaids-team.jpg` — photo on the rugby-family section (**.jpg**)
- `assets/stingrays-youth.jpg` — Stingrays photo on the rugby-family section (**.jpg**)
- `assets/history-1.jpg` … `assets/history-3.jpg` — the three static Match Gallery photos (the strip is replaced by live Drive photos when the Current Season folder has any; to add a fourth static slot, copy a `<figure class="g-item">` in index.html and point its `data-photo` at the new file)
- `assets/rincon-logo.png` / `assets/golden-rooster-logo.png` — sponsor logos
  (sponsor logos are served from this folder so a sponsor's own website can't
  silently break ours; if a file is missing the site falls back to the remote copy)

For the gallery: any slot without a matching file shows a labeled placeholder,
so the section never looks broken. Use `.jpg`. Please keep photos under about
300 KB — huge files slow the site down on phones. (Most phones can export a
smaller size, or use any free "compress image" tool.)

### Everything else (wording, new sections, design)
Send the change to whoever maintains the site and they'll update the files.

---

## Hosting

Hosted on Netlify, connected to this GitHub repository. Any change pushed here
publishes automatically. `netlify.toml` provides the pretty URLs
(/the-78-club, /merchives, /history, /fossils, /thanks, /play, /coach,
/play-thanks, /coach-thanks) and asset caching. Note that Netlify lowercases
paths, so the MERchives page lives at /merchives (lowercase) and internal links
use that form.

One admin note: the Google Drive API key in `site.js` is public by design
(the browser needs it), but it must stay restricted in the Google Cloud
Console to the Drive API only **and** to the `grunionrugby.com` referrers, so
nobody else can use it. (Verified and locked down July 2026.)
