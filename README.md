# Divya Sharma — Business Website

A responsive, service-selling website: AI Automation & Consulting, with an interactive
cost estimator and an enquiry form that saves submissions straight to your Google Sheet.

## Files
| File | What it is |
|------|------------|
| `index.html` | The website |
| `styles.css` | All styling (pastel-luxury theme, light + dark) |
| `script.js` | Estimator, animations, form submission |
| `receptionist.js` | The on-site AI receptionist (FAQ chat widget) |
| `config.js` | **The one file you edit** — your Sheet endpoint + links |
| `apps-script.gs` | Code to paste into Google Apps Script (Sheet + auto-emails) |

## Two automated features

### 1. Instant welcome email + your own alert
When someone submits the enquiry form, `apps-script.gs` now does three things:
- saves the row to your Google Sheet (as before),
- emails the **client** a warm welcome/acknowledgement right away, and
- emails **you** an instant alert with the enquiry details (reply-to is set to the client, so hitting *Reply* goes straight to them).

Emails send from the Google account that runs the script, showing as **Divya Sharma**.
Because this version sends mail, the first Save/Deploy asks for an extra
*"send email as you"* permission — allow it. **If you already deployed the old
sheet-only version, you must re-deploy a New version and approve the new
permission** (the Web app URL stays the same). Tweak the wording, sender name or
alert address at the top of `apps-script.gs`.

> Gmail's free tier allows ~100 emails/day from Apps Script — plenty for an enquiry form.

### 2. AI receptionist (FAQ chat widget)
A floating **“Ask me”** button (bottom-right) opens a chat assistant that answers
common questions about services, pricing, process and how to get started. It runs
entirely in the browser — **no API key, no backend, no cost** — and anything it
can't answer is routed to the enquiry form / LinkedIn.
Edit or add answers in the `FAQS` array at the top of `receptionist.js`.

## Your responses Sheet
All enquiries land here:
https://docs.google.com/spreadsheets/d/1I9hr5Og0-AdXYp-KqYDfhVzbcwtgOYRxc0IjoXVLPuY/edit

## Connect the form to the Sheet (one time, ~3 min)
1. Open the Sheet above → **Extensions → Apps Script**.
2. Delete the sample code, paste everything from `apps-script.gs`, **Save**.
3. **Deploy → New deployment → Web app**
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
   - **Deploy**, then **Authorize access** and allow.
4. Copy the **Web app URL** (ends in `/exec`).
5. Open `config.js` and paste it into `ENDPOINT: "..."`. Save.

That's it — new submissions now append to your Sheet automatically (with a header row added on the first one).

## Preview locally
From this folder:
```bash
python3 -m http.server 8765
```
Then open http://localhost:8765 in a browser.

## Put it online (free options)
- **Netlify Drop** — drag this folder onto https://app.netlify.com/drop
- **GitHub Pages** — push these files to a repo, enable Pages
- **Cloudflare Pages / Vercel** — connect the repo, no build step needed

> Note: the form writes to Google only from a real hosted page (or localhost) — not from inside a Claude artifact preview, which is why this is delivered as hostable files.

## Edit your pricing
All estimator numbers live in `script.js` in the `PRICING` object — change the `min`/`max`
values any time. The "from ₹…" prices in the service cards are in `index.html`.
