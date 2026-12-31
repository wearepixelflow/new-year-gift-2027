# Printed For You — 2027 New Year Keepsake Template

A mobile-first, customizable New Year 2027 digital gift card built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Supabase**.

## Features
- **Silk-ribbon opener & ruby wax seal** with smooth reveal animation and interactive falling rose petals (cursor-reactive on desktop, swipe-reactive on mobile, bloom mode on Photos).
- **4 interactive gift cards (`2 0 2 7`):**
  1. **2026 Recap** — 4 editable stat tiles + Top 3 songs.
  2. **Photos** — Swipeable Polaroid gallery with captions (up to 8 auto-compressed photos).
  3. **2027 Bucket List** — Interactive ✓ / Skip checklist saved atomically in Postgres.
  4. **Letter & Song** — Spinning vinyl bar with built-in ambient melodies or YouTube/Spotify embeds, letter, wax seal close, and optional reply note.
- **Clean recipient view (`/g/[id]`):** Zero editor buttons, `noindex` privacy tags, dynamic WhatsApp/IG Open Graph preview card.
- **Mobile-first creator studio (`/create`):** 5-step wizard with live preview, direct single-image upload (`/api/upload`), built-in **Heart & Classic QR Code PNG studio**, and a secret **private edit link (`/edit/[id]?key=...`)**.
- **Topmate-ready access gate:** Optional `ACCESS_GATE_ENABLED=true` lock backed by an atomic Supabase `claim_access_code` RPC.

## Quick Setup
1. **Supabase:**
   - Run `supabase/schema.sql` in **SQL Editor**.
   - Create a public Storage bucket named `gift-media`.
2. **Environment variables** (copy `.env.example` → `.env.local`):
   ```env
   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your_secret_key
   SUPABASE_STORAGE_BUCKET=gift-media
   ACCESS_GATE_ENABLED=false
   NEXT_PUBLIC_SITE_URL=https://your-live-domain.com
   ```
3. **Run locally:**
   ```bash
   npm install
   npm run dev
   ```
4. **Deploy to Vercel:**
   - Push to a private GitHub repo, import in Vercel, add the env vars above (set `ACCESS_GATE_ENABLED=true` when selling on Topmate), deploy, and update `NEXT_PUBLIC_SITE_URL` to your live URL.
