# Florian Solar Products — Internal Parts Ticket Pricing App (v1)

A zero-build, GitHub Pages–ready internal web app for building, tracking, and printing/exporting **Florian Solar Products, L.L.C.** Parts Order quotes.

## Key Features
- **Full Florian Solar Products Catalog** preloaded (Glass Replacement, Single Pane, Panel Board, Clips/Screws/Caps, Door Kits & Windows, Gaskets & Tape, 3–14 Bay Ridge & Side Vents, Greenhouse Add-ons, Janco Roll-Up Slat Shades).
- **Custom Glass Calculator**: `SqFt = (L × W) / 144`, Good (`$37.00/sqft`), Better (`$50.75/sqft`), Best (`$61.00/sqft`), Trapezoid (`+$100`), Custom Shape (`+$275`).
- **One-Off Custom Line Items** + editable Qty, Description, SqFt, Weight, and Unit Price.
- **Pricing Rules**:
  - Whole-quote **Customer / Dealer / Warranty** discounts on Material Cost only (+ custom % override).
  - Optional Surcharge (`$` or `%`), Boxing (`qty × $75` + Box Dimensions reference), Freight, and optional Estimated Labor Cost.
  - **Auto SC Sales Tax** when `Ship To State = SC` (configurable default % in Settings, per-quote override).
  - Displays both **Total Material Cost Shipped** and **Total Material Cost Shipped if CC Used (+4%)**.
- **Print / PDF Parts Order Form**: Official layout with rep contact block, SqFt & Weight totals, full Terms & Conditions, Signature & Billing Address lines, **Check / ACH-Wire / Credit Card** checkboxes, blank Credit Card fill-in fields, **NO AMERICAN EXPRESS**, and **4% Processing Fee** notices.
- **Multi-Rep Team Support**: Email/password login with **Admin** (Catalog Manager, Bulk % Price Increase, Reps & Settings) and **Sales Rep** roles.
- **Works Immediately in Local Mode** (browser storage) and upgrades cleanly to **Supabase Auth + PostgreSQL**.

---

## Deploy to GitHub Pages (No Vercel Needed)

1. Create a new repository on [GitHub](https://github.com/new) (e.g., `florian-parts-pricing`).
2. Upload or push all files in this folder to the `main` branch.
3. In your GitHub repo, go to **Settings → Pages**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/ (root)`
   - Click **Save**.
4. Your app will be live at `https://<your-username>.github.io/florian-parts-pricing/` within ~30 seconds.

---

## Connect Supabase for Multi-Rep Cloud Sync

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run:
   1. `supabase/schema.sql`
   2. `supabase/seed.sql`
3. In **Authentication → Users**, create accounts for your sales reps, then insert their matching rows in `public.profiles` (set `role = 'admin'` for managers).
4. Copy your **Project URL** and **Anon Key** from **Project Settings → API** into `config.js` (or enter them in the app under **Reps & Settings → Supabase Cloud Connection**).
