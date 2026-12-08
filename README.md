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

Submissions go to a Pabbly Connect webhook (`SUBMIT_URL` in `config.js`) as a **JSON POST**.
JSON is used because Pabbly's "Catch Webhook" captured multipart file uploads with no data.

Fields posted:

| Field | Example |
|---|---|
| `website_address` | `https://www.yourbusiness.co.za` |
| `phone_number` | `+27821234567` |
| `country_code` | `+27` |
| `phone_local` | `082 123 4567` |
| `display_name` | `Acme Plumbing` |
| `business_email` | `hello@acme.co.za` (may be empty) |
| `business_industry` | `Restaurant` (may be empty) |
| `company_logo_filename` | `logo.png` |
| `company_logo_original_filename` | `logo.jpg` |
| `company_logo_mime` | `image/png` |
| `company_logo_base64` | the logo as base64 PNG, resized to max 640 px |
| `submitted_at` | ISO timestamp |
| `source_url` | page the form was submitted from |

With `SUBMIT_URL` left empty the page runs in demo mode: nothing is sent, the payload is logged to
the console, and the success screen appears.

## Hosting

Any static host works (WordPress page/iframe, Netlify, GitHub Pages, cPanel). Upload the folder as-is.
