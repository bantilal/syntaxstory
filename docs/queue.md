# Work queue

## Done
Public site, admin panel, tests, SEO files, Supabase database, Netlify deploy.
- Speed: in-memory read cache (60 s, cleared on every admin save), instant loading screen, no repeated database reads per click.
- Look: soft light-blue theme, dark mode toggle in the header (saved in the browser).
- New tools: image converter and 6 format pages (JPG, PNG, WebP), PDF to JPG, PDF to PNG, image/JPG/PNG to PDF.
- QR code category: generator for every type plus separate pages for website, WhatsApp, Wi-Fi, UPI, vCard, email, phone, SMS, text, location and social QR.
- Account area (`/account/`): sign-up with a 6 digit email code (real email only, no temporary mail, one account per mailbox), up to 5 link pages each, tracking of views, QR scans and link taps.
- QR poster designer: stand, card, A5, A4, sticker and banner with the user's own picture; PNG, JPG, WebP or print-size PDF.
- QR scan address `/q/name/` counts the scan, then opens the page or goes straight to WhatsApp, a call or another link.
- Animated how-it-works walkthrough on the home page.
- Page builder for member pages: drag and drop blocks (name, heading, text, picture, links, button, QR, columns), colours, fonts, corners, live phone preview. Up to 30 links per page.
- Forgot password and change password for site members (code to the registered email) and for admins (code to a personal recovery email set in Admin, Security). Seven email templates are previewed in `docs/email-previews/`.
- Admin "Site members" page: stats, search, block, unblock and delete.
- Currency converter (`/finance/currency-converter/`) with live rates and six pair pages (USD, EUR, GBP, AED, SAR, AUD to INR).
- Ads manager: add ad units in Admin, Ads (spot, format, device, sizes, AdSense slot ID) with no code change. Spots: home, tool, category, blog (top, in-article, bottom), footer on every page, and the Generate button ad. Needs an AdSense slot ID per unit.
- Google Search Console: verification file and meta tag, brand keywords (QuickToolBox by NumSkillz).
- Admin, Settings, Email: Resend or SMTP (Gmail, Hostinger, Resend SMTP) saved in the database, secrets encrypted, with a test email button. Environment values are the fallback.
- Admin, Settings, SEO and Analytics: home title and description, site keywords, Google and Bing verification, GA, Tag Manager, Meta Pixel. AdSense ID in Admin wins over ADSENSE_CLIENT.
- 11 new guides, longer how-to text on every new tool, category pages list what each tool does.

## Next (needs the owner)
- Review locally, then say "ok" before anything is pushed or merged
- New content is added to the database by `ensureContent()` on first start after deploy
- Email codes need `RESEND_API_KEY` and `MAIL_FROM` (in `.env.local`; add them in Netlify too). With the test sender `onboarding@resend.dev` Resend only delivers to the account owner's own address, so verify a domain in Resend before real users sign up
- Restart the local server once so the new tables and columns (`auth_codes`, `users.recovery_email`, `profiles.layout`) and the currency tools are created
- Set a recovery email in Admin, Security (password reset codes go there)
- Check the page-view counter in the admin dashboard (`PageView.tsx` was rebuilt)
- Set a real contact email in admin Settings
- Rotate the database password and Supabase secret key
- Self-host the Inter font in `public/fonts/`

## Later (see `later/`)
Content bot (drafts API is ready: `POST /api/bot/drafts/`), AI text rewriter, custom domains for link pages.
