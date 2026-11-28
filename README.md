# Divya Sharma — Business Website

A responsive, service-selling website: AI Automation & Consulting, with an interactive
cost estimator and an enquiry form that saves submissions straight to your Google Sheet.

## Files
| File | What it is |
|------|------------|
| `index.html` | The website |
| `styles.css` | All styling (pastel-luxury theme, light + dark) |
| `script.js` | Estimator, animations, form submission |
| `config.js` | **The one file you edit** — your Sheet endpoint + links |
| `apps-script.gs` | Code to paste into Google Apps Script (connects the form to your Sheet) |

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
