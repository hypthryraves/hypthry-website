# HYPTHRY — website

A static site (plain HTML, CSS and JavaScript — no build step) hosted on Vercel.
**Events are managed from the HYPTHRY Google Sheet — no code, no re-uploading.**

```
index.html                   Home: featured drop, all drops, formats, join, about
events/event.html            One page for every event (event.html?id=coffee-rave)
partners.html                Host with us — venue / brand enquiry form
assets/js/config.js          Links (sheet URL, WhatsApp, Instagram, email)
assets/js/site.js            Reads the sheet + all interactions
assets/css/site.css          Styles
setup/google-apps-script.gs  The script behind the Google Sheet
```

## Managing events (Google Sheet → website, live in ~30 seconds)

**Events tab — one row per event**
| column | what it does |
|---|---|
| id | short link name, e.g. `coffee-rave-02`. Lowercase, dashes, never change it after sharing |
| status | `announced` (button: Get early access) · `on sale` (button: Get tickets, uses ticket_url) · `sold out` · `past` (removed from the site lists) · `hidden` |
| featured | `yes` = the big event on the homepage. Keep only one `yes` |
| drop | label like `Drop 003` |
| name | e.g. `Coffee Rave — Vol. 02` |
| format | `Coffee Rave` · `Rave` · `Boiler Room` · `Movement` — picks the artwork and light/dark look |
| date, time, venue, area | shown exactly as you type them |
| lineup | artists separated by commas |
| tagline | short line, e.g. `Beats · Brews · Daylight` |
| info | "Good to know" box on the event page |
| ticket_url | link from your ticketing platform |

**Tiers tab — one row per ticket tier**
| column | what it does |
|---|---|
| event_id | the event's id from the Events tab |
| tier | e.g. `Early Bird` |
| price | e.g. `₹499` |
| status | `available` · `sold out` (shown crossed out) · `hidden` |

Common jobs:
- **Announce a new event:** add a row in Events (status `announced`), add its tiers, set `featured` to `yes` (and the old one to `no`).
- **Open ticket sales:** paste the `ticket_url`, change status to `on sale`.
- **Tier sold out:** set that tier's status to `sold out`. When every tier is sold out the button becomes "Join the waitlist" automatically.
- **Remove a tier:** set it to `hidden` (or delete the row).
- **Change price / date / time / venue:** just edit the cell.
- **Event over:** set status to `past`.
- **Share an event:** `https://YOUR-SITE.vercel.app/events/event?id=THE-ID`

The site also remembers the last version it loaded, so pages appear instantly and refresh when the sheet changes.

## Sign-ups and partner enquiries
Fan sign-ups land in the **Sign-ups** tab, partner enquiries in **Partners** — same Google Sheet.

## Script setup / updates
See the steps at the top of `setup/google-apps-script.gs`. After changing the script: Deploy → Manage deployments → ✏️ → Version: New version → Deploy (the URL stays the same).

## Deploying changes to the site files
Edit on GitHub (pencil icon, or press `.` for the web editor) → Commit. Vercel republishes automatically.
