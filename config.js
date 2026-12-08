/**
 * Form configuration
 * ------------------
 * SUBMIT_URL: where submissions are sent. Any endpoint that accepts a
 * multipart/form-data POST will work — e.g. a Pabbly Connect, Make or Zapier
 * webhook that then creates the item on your monday.com board.
 *
 * Fields sent:
 *   website_address, phone_number (full international number, e.g. +27211234567),
 *   country_code, phone_local, display_name, company_logo (file),
 *   business_email, business_industry, submitted_at, source_url
 *
 * Leave SUBMIT_URL empty to run in demo mode (nothing is sent; the success
 * screen is shown and the payload is logged to the browser console).
 */
window.TMN_FORM_CONFIG = {
  SUBMIT_URL: "https://connect.pabbly.com/webhook-listener/webhook/IjU3NmQwNTZhMDYzMDA0MzQ1MjZiIg_3D_3D_pc/IjU3NjcwNTZhMDYzNDA0MzU1MjZjNTUzNzUxMzYi_pc",
  // false: read the reply so real errors are shown (Pabbly sends CORS headers).
  // true: send without reading the reply (only for endpoints
  // that do not return CORS headers).
  NO_CORS: false,
  MAX_LOGO_MB: 5,
  RECOMMENDED_LOGO_PX: 640
};
