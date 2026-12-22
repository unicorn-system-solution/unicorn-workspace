# Unicorn System Solutions — Publish & Mobile App Guide

This folder is **100% ready to publish** with zero build step required.

## 1. Where is the database stored?

- **Default (right now, out of the box):** Inside the browser on each device using **IndexedDB** (`UnicornSystemSolutionsDB`), with a `localStorage` fallback (`unicorn_ops_v2`). Any older records from `unicorn_ops_v1` are migrated automatically.
- **What that means:**
  - It works **fast and offline** immediately.
  - Phone and computer keep **separate** local databases unless you either:
    1. Use **Data & sync → Download JSON backup / Restore JSON backup**, **OR**
    2. Turn on the optional **Cloud Database Sync (Supabase)** described in Section 4 below so your phone and computer stay automatically synced in real time.

> Always download a JSON backup from **Data & sync** occasionally (you can send the file to your own WhatsApp or save it in Google Drive).

---

## 2. How to publish the website FREE (HTTPS required for mobile app install)

Choose any one of these free hosts:

### Option A: Netlify Drop (easiest — 1 minute)
1. Go to https://app.netlify.com/drop
2. Drag and drop this entire folder (`unicorn system solution`) onto the page.
3. Netlify publishes it immediately and gives you an HTTPS link like `https://unicorn-system-solutions.netlify.app`.
4. (Optional) Change the site name under **Site configuration → Change site name**.

### Option B: Vercel / Cloudflare Pages / GitHub Pages
- All config files (`netlify.toml`, `vercel.json`, `_headers`) are already included.
- Push this folder to GitHub and connect it to Vercel, Netlify, or Cloudflare Pages (output directory: `.`, build command: empty).

---

## 3. How to install the mobile shortcut app (linked to the website)

Once published over **HTTPS**, open your published link on the phone:

- **Android (Google Chrome / Edge):**
  1. Open the website link on your phone.
  2. Tap **Install App** in the top bar (or go to **More → Install app → Install App Now**).
  3. The **Unicorn Ops** icon with your logo appears on the home screen. It opens full-screen, connects directly to your live website URL, and updates automatically whenever you update the website!
- **iPhone / iPad (Safari):**
  1. Open the website link in **Safari**.
  2. Tap **Share** (square with arrow) → **Add to Home Screen** → **Add**.
- **Optional Android `.apk` file:**
  - If you ever want a `.apk` file to share via WhatsApp, paste your published HTTPS link into https://www.pwabuilder.com and generate a signed Android package wrapped directly around your live website URL.

---

## 4. Optional: Share ONE live Cloud Database across Phone & PC (Supabase Free Tier)

1. Create a free account at https://supabase.com and click **New Project**.
2. Open **SQL Editor → New Query**, paste the full contents of `supabase-schema.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (e.g. `https://xxxx.supabase.co`)
   - **anon / public key**
4. Open your published Unicorn Ops app → **Data & sync → Optional Cloud Database Sync**.
5. Paste the Project URL and Anon Key, enter your email & password, and tap **Create account** (then confirm email if Supabase asks, and tap **Sign in & Sync**).
6. Sign in with the same email & password on both your phone app and office computer — every edit syncs automatically!

Security note: `supabase-schema.sql` enables strict **Row Level Security (RLS)** so only the signed-in owner can read or edit their business records. Your password is never saved in the browser.

---

## Files in this publishable setup

| File | Purpose |
| --- | --- |
| `index.html` | Main web app & PWA shell |
| `styles.css` | Unicorn brand styling, desktop/tablet/mobile card UI, print sheet |
| `db.js` | IndexedDB + localStorage fallback + backup/CSV + optional Supabase sync |
| `app.js` | All 8 business modules + Data & Sync + Install App + quick actions |
| `manifest.webmanifest` | Mobile install manifest + icons + home-screen shortcuts |
| `sw.js` | Service Worker for fast loading & offline support |
| `logo.png` | Clean circular logo extracted from `logo.jpeg` |
| `icon-*.png`, `apple-touch-icon.png`, `favicon-*.png` | App icons (`192`, `512`, maskable, Apple Touch Icon, favicons) |
| `supabase-schema.sql` | One-time PostgreSQL table + RLS policies for optional cloud sync |
| `netlify.toml`, `vercel.json`, `_headers` | Publish-ready security & cache headers |
| `unicorn-system-solutions.html` | Redirects seamlessly to `index.html` |
