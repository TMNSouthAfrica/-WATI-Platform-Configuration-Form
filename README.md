# WhatsApp Platform Configuration Form — The Messenger Network

A branded landing-page version of the monday.com WorkForm
"WhatsApp Platform Configuration Form", styled to The Messenger Network CI
(Outfit + Nunito, navy `#202a43`, green `#57d163`, light blue `#36b1c4`, orange `#ff8f1c`).

## Fields (same as the original form)

| Field | Type | Required |
|---|---|---|
| Website Address | URL | Yes |
| WhatsApp contact number | Phone (country code + number) | Yes |
| Display name | Text | Yes |
| Company Logo | Image upload (PNG/JPG/WEBP/SVG, max 5 MB) | Yes |
| Email for business contact | Email | No |
| Business industry | Dropdown | No |

Extras: a live WhatsApp profile preview (with the logo cropped to a circle), a warning when the logo
isn't square or is under 640×640, inline validation, a spam honeypot, and "Submit another response".

## Files

- `index.html`: the page
- `styles.css`: brand styling
- `script.js`: validation, logo preview, live preview, submission
- `config.js`: **set `SUBMIT_URL` here**
- `assets/`: TMN logos

## Connecting submissions

Currently connected to a Pabbly Connect webhook (see `config.js`). `NO_CORS: true` sends the
submission without reading Pabbly's reply, so a missing CORS header can't cause a false error.


This is a static page, so it can't hold a monday.com API token safely. Point `SUBMIT_URL` in
`config.js` at a webhook (Pabbly Connect, Make, Zapier, etc.) that accepts `multipart/form-data`,
and have that workflow create the item and upload the logo on your monday.com board.

Fields posted: `website_address`, `phone_number` (e.g. `+27821234567`), `country_code`,
`phone_local`, `display_name`, `company_logo` (file), `business_email`, `business_industry`,
`submitted_at`, `source_url`.

With `SUBMIT_URL` left empty the page runs in demo mode: nothing is sent, the payload is logged to
the console, and the success screen appears.

## Hosting

Any static host works (WordPress page/iframe, Netlify, GitHub Pages, cPanel). Upload the folder as-is.
