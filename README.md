# HYPTHRY — website

A static site (plain HTML, CSS and JavaScript — no build step) ready for Vercel.

```
index.html                 Home: Coffee Rave drop, formats, join, about
events/coffee-rave.html    Drop 001 page
events/rave.html           Drop 002 page (mascot's eyes follow the cursor)
partners.html              Host with us — venue / brand enquiry form
assets/js/config.js        ← the only file you need to edit day to day
assets/css/site.css        Styles
assets/js/site.js          Interactions
assets/img/                Logo, wordmarks, graphics
setup/google-apps-script.gs  Sign-ups → Google Sheet
```

## Put it online with Vercel (free)

**Option A — GitHub (recommended, updates go live on every push)**
1. Create a new GitHub repository and upload everything in this folder.
2. Go to vercel.com → Add New → Project → import that repository.
3. Framework preset: **Other**. No build command, no output directory. Click Deploy.
4. In Project → Settings → Domains you can rename the free address, e.g. `hypthry.vercel.app`.

**Option B — from your computer**
1. Install Node.js, then in this folder run: `npx vercel` and follow the prompts.
2. `npx vercel --prod` publishes the live version.

When you buy a domain later: Vercel → Settings → Domains → Add, and follow the DNS steps. Nothing in the site needs to change.

## Turn on sign-ups (email + WhatsApp)
Follow the steps at the top of `setup/google-apps-script.gs` (about 5 minutes), then paste the Web app URL into `SIGNUP_ENDPOINT` in `assets/js/config.js`. Fan sign-ups land in a **Sign-ups** tab and venue/brand enquiries from the partner page land in a **Partners** tab of the same Google Sheet.

Also in `config.js`:
- `WHATSAPP_URL` — your WhatsApp channel link (already set)
- `INSTAGRAM_URL` — your Instagram profile
- `CONTACT_EMAIL` — for venues, brands and tables

## Tickets
In `config.js` → `TICKETS`, each event has a `url` and three tiers.
- While `url` is empty the big button says **Get early access** and sends people to the sign-up form.
- Paste your ticketing link (District, Skillbox, etc.) into `url` and it becomes **Get tickets**.
- Set real prices in each tier's `price`.

## Event details
Replace the `[Date]`, `[Venue]`, `[Artist]` placeholders directly in `index.html` and the files in `events/`.
To add a new drop, copy `events/coffee-rave.html` (light) or `events/rave.html` (dark), rename it, change the text and artwork, and add a matching entry under `TICKETS` in `config.js` (use the same name as the page's `data-event`).
